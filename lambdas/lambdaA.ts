/* eslint-disable import/extensions, import/no-absolute-path */
import { SNSHandler } from "aws-lambda";
import { PutCommand } from "@aws-sdk/lib-dynamodb";
import { DBEventItem, Event } from "../shared/types";
import { createDDbDocClient } from "../shared/db";

const ddbDocClient = createDDbDocClient();

export const handler: SNSHandler = async (event) => {
  console.log("Event ", JSON.stringify(event));

  for (const record of event.Records) {
    const body = JSON.parse(record.Sns.Message) as Event;
    const venueType = record.Sns.MessageAttributes["venue_type"]?.Value;
    const eventType = record.Sns.MessageAttributes["event_type"]?.Value;

    if (eventType === "Sport" && venueType === "Theatre") {
      throw new Error(
        `Invalid combination: eventType=${eventType}, venueType=${venueType}`
      );
    }

    const item: DBEventItem = {
      ...body,
      venueType: venueType as DBEventItem["venueType"],
      eventType: eventType as DBEventItem["eventType"],
      ticketsSold: 0,
    };

    await ddbDocClient.send(
      new PutCommand({
        TableName: process.env.TABLE_NAME,
        Item: item,
      })
    );
  }
};
