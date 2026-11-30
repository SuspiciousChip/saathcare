# Deploy SaathCare on Vercel

SaathCare runs as one full-stack Next.js application on Vercel. Its API routes
store check-ins and tasks in the existing AWS DynamoDB table.

## Required Vercel environment variables

- `SAATHCARE_TABLE_NAME=SaathCare`
- `SAATHCARE_WORKSPACE_ID=demo`
- `AWS_REGION=ap-southeast-2`
- `AWS_ROLE_ARN=arn:aws:iam::<account-id>:role/SaathCareVercelRole`

AWS credentials should be supplied through Vercel OIDC federation. Do not place
long-lived AWS access keys in the repository.

## Deploy

Import the public GitHub repository into Vercel, or deploy from this directory:

```sh
npx vercel
npx vercel --prod
```

Vercel detects Next.js automatically. After the production deployment, create a
check-in, refresh the page, and confirm that it remains visible.

## DynamoDB table

The table must be in `ap-southeast-2` with these String keys:

- Partition key: `workspace_id`
- Sort key: `record_key`
