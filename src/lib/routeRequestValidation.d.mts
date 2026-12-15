import type { RouteAnchor, RoutePreferences, RouteSegmentInput } from "@/types/adventure";

type RouteBuildValidation =
  | { success: false; error: string }
  | {
      success: true;
      name: string;
      anchors: RouteAnchor[];
      preferences: RoutePreferences | undefined;
      segments: RouteSegmentInput[] | undefined;
    };

export function validateRouteBuildBody(body: unknown): RouteBuildValidation;
