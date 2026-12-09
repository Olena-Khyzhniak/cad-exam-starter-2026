/* eslint-disable import/extensions, import/no-absolute-path */
import { SQSHandler } from "aws-lambda";
import { PutCommand } from "@aws-sdk/lib-dynamodb";
import { Order } from "../shared/types";
import { createDDbDocClient } from "../shared/db";

const ddbDocClient = createDDbDocClient();

export const handler: SQSHandler = async (event) => {
  console.log("Event ", JSON.stringify(event));

  for (const record of event.Records) {
    const snsMessage = JSON.parse(record.body);
    const order = JSON.parse(snsMessage.Message) as Order;

    // skip add-event messages that have no orderId
    if (!order.orderId) {
      console.log("Skipping non-order message");
      continue;
    }

    await ddbDocClient.send(
      new PutCommand({
        TableName: process.env.TABLE_NAME,
        Item: {
          ...order,
          timeStamp: new Date().toString(),
        },
      })
    );
  }
};
