"use client";

import { List, ListItem } from "@astryxdesign/core/List";
import { Text } from "@astryxdesign/core/Text";

const steps = [
  ["Shortlist a home", "Filter by area, size and budget, then open the ones that fit."],
  ["Send an enquiry", "Leave your name, number and when you want to move."],
  ["Hear from the agent", "The agent who listed the home gets your details."],
  ["Visit before you decide", "See the rooms, the light and the walk to the station yourself."],
];

export default function Steps() {
  return (
    <List listStyle="decimal" hasDividers density="spacious">
      {steps.map(([title, text]) => (
        <ListItem key={title} label={title} description={<Text color="secondary">{text}</Text>} />
      ))}
    </List>
  );
}
