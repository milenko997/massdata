import type { NextApiRequest, NextApiResponse } from "next";

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    res.status(405).end("Method Not Allowed");
    return;
  }

  const upstreamResponse = await fetch(process.env.NEXT_PUBLIC_GRAPHQL_ENDPOINT as string, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(req.body),
  });

  const body = await upstreamResponse.text();
  res.status(upstreamResponse.status);
  res.setHeader("Content-Type", upstreamResponse.headers.get("content-type") ?? "application/json");
  res.send(body);
}
