import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import {
  DynamoDBDocumentClient,
  QueryCommand,
  TransactWriteCommand,
  UpdateCommand,
} from "@aws-sdk/lib-dynamodb";
import { awsCredentialsProvider } from "@vercel/oidc-aws-credentials-provider";

import { computeDashboard } from "./care-engine";
import {
  checkInToItem,
  itemToCheckIn,
  itemToTask,
  taskToItem,
} from "./dynamodb-records";
import { CareTask, CheckIn, DashboardResponse, TaskStatus } from "./types";

const tableName = process.env.SAATHCARE_TABLE_NAME;
const workspaceId = process.env.SAATHCARE_WORKSPACE_ID ?? "demo";
const roleArn = process.env.AWS_ROLE_ARN;

const documentClient = DynamoDBDocumentClient.from(
  new DynamoDBClient({
    region: process.env.AWS_REGION ?? "ap-southeast-2",
    credentials: roleArn
      ? awsCredentialsProvider({ roleArn, audience: "sts.amazonaws.com" })
      : undefined,
    maxAttempts: 3,
  }),
  { marshallOptions: { removeUndefinedValues: true } }
);

function requireTableName(): string {
  if (!tableName) throw new Error("SAATHCARE_TABLE_NAME is required for DynamoDB storage.");
  return tableName;
}

async function queryRecords(prefix: "CHECKIN#" | "TASK#", limit: number) {
  const response = await documentClient.send(new QueryCommand({
    TableName: requireTableName(),
    KeyConditionExpression: "workspace_id = :workspace AND begins_with(record_key, :prefix)",
    ExpressionAttributeValues: {
      ":workspace": workspaceId,
      ":prefix": prefix,
    },
    ScanIndexForward: false,
    Limit: limit,
  }));
  return response.Items ?? [];
}

export async function getDynamoCheckIns(): Promise<CheckIn[]> {
  return (await queryRecords("CHECKIN#", 50)).map(itemToCheckIn);
}

export async function getDynamoTasks(): Promise<CareTask[]> {
  const tasks = (await queryRecords("TASK#", 150)).map(itemToTask);
  return tasks.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function getDynamoDashboard(): Promise<DashboardResponse> {
  const [checkIns, tasks] = await Promise.all([getDynamoCheckIns(), getDynamoTasks()]);
  return computeDashboard(checkIns, tasks);
}

export async function saveDynamoCheckIn(checkIn: CheckIn, tasks: CareTask[]): Promise<void> {
  await documentClient.send(new TransactWriteCommand({
    TransactItems: [checkInToItem(workspaceId, checkIn), ...tasks.map((task) => taskToItem(workspaceId, task))].map((item) => ({
      Put: {
        TableName: requireTableName(),
        Item: item,
        ConditionExpression: "attribute_not_exists(workspace_id) AND attribute_not_exists(record_key)",
      },
    })),
  }));
}

export async function updateDynamoTask(
  taskId: string,
  patch: { assignee?: string | null; status?: TaskStatus }
): Promise<CareTask | null> {
  const names: Record<string, string> = {};
  const values: Record<string, unknown> = {};
  const assignments: string[] = [];

  if (patch.assignee !== undefined) {
    names["#assignee"] = "assignee";
    values[":assignee"] = patch.assignee;
    assignments.push("#assignee = :assignee");
  }
  if (patch.status !== undefined) {
    names["#status"] = "status";
    names["#completedAt"] = "completedAt";
    values[":status"] = patch.status;
    values[":completedAt"] = patch.status === "completed" ? new Date().toISOString() : null;
    assignments.push("#status = :status", "#completedAt = :completedAt");
  }

  try {
    const response = await documentClient.send(new UpdateCommand({
      TableName: requireTableName(),
      Key: { workspace_id: workspaceId, record_key: `TASK#${taskId}` },
      UpdateExpression: `SET ${assignments.join(", ")}`,
      ExpressionAttributeNames: names,
      ExpressionAttributeValues: values,
      ConditionExpression: "attribute_exists(workspace_id) AND attribute_exists(record_key)",
      ReturnValues: "ALL_NEW",
    }));
    return response.Attributes ? itemToTask(response.Attributes) : null;
  } catch (error) {
    if (error instanceof Error && error.name === "ConditionalCheckFailedException") return null;
    throw error;
  }
}
