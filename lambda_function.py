def lambda_handler(event, context):
    """A basic calculator that runs as an AWS Lambda function."""
    try:
        num1 = float(event["num1"])
        num2 = float(event["num2"])
        operation = event["operation"].strip().lower()

        if operation == "add":
            result = num1 + num2
        elif operation == "subtract":
            result = num1 - num2
        elif operation == "multiply":
            result = num1 * num2
        elif operation == "divide":
            if num2 == 0:
                return {"statusCode": 400, "message": "Cannot divide by zero."}
            result = num1 / num2
        else:
            return {
                "statusCode": 400,
                "message": "Operation must be add, subtract, multiply, or divide."
            }

        return {
            "statusCode": 200,
            "num1": num1,
            "num2": num2,
            "operation": operation,
            "result": result
        }

    except (KeyError, TypeError, ValueError):
        return {
            "statusCode": 400,
            "message": "Provide num1, num2, and operation with valid values."
        }
