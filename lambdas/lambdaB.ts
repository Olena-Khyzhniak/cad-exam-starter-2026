import { SQSHandler } from "aws-lambda";

export const handler: SQSHandler = async (event) => {
  console.log("Event ", JSON.stringify(event));

  for (const record of event.Records) {
    const body = JSON.parse(record.body);
    console.log("Failed event message: ", JSON.stringify(body));
  }
};
