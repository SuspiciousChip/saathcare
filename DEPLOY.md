# Deploy SaathCare to AWS

SaathCare deploys as one Next.js application on AWS. Its existing API routes run
inside the server function and persist check-ins and tasks in the existing
`SaathCare` DynamoDB table. This deployment does not create or use Aurora.

## Prerequisites

- Node.js 22 or newer
- AWS CLI v2 authenticated to the account that owns the DynamoDB table
- Permission to use CloudFormation, IAM, Lambda, CloudFront, S3, and DynamoDB

The table must have these String keys:

- Partition key: `workspace_id`
- Sort key: `record_key`

## Deploy

Use the same Region as the DynamoDB table. The project defaults to `ap-south-1`.

```sh
npm install
export AWS_REGION=ap-south-1
export SAATHCARE_AWS_REGION=ap-south-1
export SAATHCARE_TABLE_NAME=SaathCare
export SAATHCARE_WORKSPACE_ID=demo
npx cdk bootstrap
npm run deploy
```

The deploy prints a `HostingUrl` CloudFormation output. Open that URL and create
a check-in, refresh the page, and confirm that the record remains visible.

## Validate without deploying

```sh
npm run deploy:synth
```

This builds the Next.js app through OpenNext and synthesizes the CloudFormation
template without changing the AWS account.

## Remove hosting

```sh
npm run destroy
```

This removes the hosting stack. It does not delete the separately created
`SaathCare` DynamoDB table or its data.
