# AWS Lambda Calculator (Python)

## Project overview
A tiny calculator implemented as an AWS Lambda function. It performs addition, subtraction, multiplication, and division. No database, external library, API Gateway, or EC2 instance is needed for the basic demonstration.

## AWS service
- AWS Lambda: runs the Python calculator code on demand.
- AWS CloudWatch Logs: shows execution logs for the function.

## Create and test (about 5–10 minutes if your AWS account is ready)
1. Sign in to the AWS Management Console and open **Lambda**.
2. Choose **Create function**.
3. Select **Author from scratch**.
4. Function name: `PythonBasicCalculator`.
5. Runtime: **Python 3.12** (or the current Python runtime available in your region).
6. Keep the default execution role option that creates a basic Lambda role, then create the function.
7. In the code editor, replace the sample code in `lambda_function.py` with the contents of this project's `lambda_function.py`.
8. Choose **Deploy**.
9. Open the **Test** tab, create a test event, and paste the JSON from `test-event.json`.
10. Choose **Test**. The response should show `statusCode: 200` and `result: 25`.

## Test other operations
Change `operation` to one of:
- `add`
- `subtract`
- `multiply`
- `divide`

Example division event:
```json
{
  "num1": 20,
  "num2": 5,
  "operation": "divide"
}
```

Try dividing by zero to see the validation response.

## GitHub repository suggestion
Repository name: `AWS-Lambda-Python-Calculator`

Upload:
- `lambda_function.py`
- `test-event.json`
- `README.md`

Do not upload AWS credentials, access keys, or passwords.

## Architecture
Test event / AWS Lambda console -> AWS Lambda (Python function) -> calculation result.
CloudWatch Logs can be used to inspect function execution.

## Conclusion
This project demonstrates a basic serverless Python function on AWS Lambda. It is intentionally small and suitable for learning how to create, deploy, and test a Lambda function.

## Limitation
This is a Lambda-console demonstration, not a public website or full calculator app. API Gateway and a frontend can be added later if required by the assessment.
