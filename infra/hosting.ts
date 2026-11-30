import * as cdk from "aws-cdk-lib";
import * as dynamodb from "aws-cdk-lib/aws-dynamodb";
import { Hosting, HostingPresets } from "@aws-blocks/blocks/cdk";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const projectRoot = join(dirname(fileURLToPath(import.meta.url)), "..");
const app = new cdk.App();

const region = process.env.SAATHCARE_AWS_REGION ?? "ap-south-1";
const tableName = process.env.SAATHCARE_TABLE_NAME ?? "SaathCare";
const workspaceId = process.env.SAATHCARE_WORKSPACE_ID ?? "demo";

const stack = new cdk.Stack(app, "SaathCareWeb", {
  env: {
    account: process.env.CDK_DEFAULT_ACCOUNT,
    region,
  },
  description: "SaathCare Next.js application backed by DynamoDB",
});

const hosting = new Hosting(stack, "Hosting", {
  ...HostingPresets.production,
  root: projectRoot,
  framework: "nextjs",
  buildCommand: "npm run build",
  buildOutputDir: ".next",
  environment: {
    SAATHCARE_TABLE_NAME: tableName,
    SAATHCARE_WORKSPACE_ID: workspaceId,
  },
});

const table = dynamodb.Table.fromTableName(stack, "CareTable", tableName);

if (hosting.ssrFunction) {
  table.grantReadWriteData(hosting.ssrFunction);
}

if (hosting.ssrWebFunction) {
  table.grantReadWriteData(hosting.ssrWebFunction.grantPrincipal);
}

new cdk.CfnOutput(stack, "DynamoDBTableName", {
  value: table.tableName,
  description: "DynamoDB table used by the SaathCare API routes",
});
