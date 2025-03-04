
import { useState } from "react";
import { PublicLayout } from "@/components/layout/PublicLayout";
import { RssFeedValidator } from "@/components/rss-validator/RssFeedValidator";

export default function ValidateFeed() {
  return (
    <PublicLayout>
      <div className="container mx-auto py-8">
        <div className="mb-6">
          <h1 className="text-3xl font-bold mb-2">Podcast RSS Feed Validator</h1>
          <p className="text-gray-600">
            Validate your podcast RSS feed against industry standards and best practices
          </p>
        </div>
        
        <RssFeedValidator />
      </div>
    </PublicLayout>
  );
}
