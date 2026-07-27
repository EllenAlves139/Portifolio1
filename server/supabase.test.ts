import { describe, it, expect } from "vitest";
import { createClient } from "@supabase/supabase-js";

describe("Supabase Configuration", () => {
  it("should validate Supabase credentials", async () => {
    const supabaseUrl = process.env.VITE_SUPABASE_URL;
    const supabaseKey = process.env.VITE_SUPABASE_ANON_KEY;

    expect(supabaseUrl).toBeDefined();
    expect(supabaseKey).toBeDefined();

    if (!supabaseUrl || !supabaseKey) {
      throw new Error("Supabase credentials not configured");
    }

    // Create client and test connection
    const supabase = createClient(supabaseUrl, supabaseKey);

    // Test basic connection by fetching auth status
    const { data, error } = await supabase.auth.getSession();

    // We expect either valid data or an auth error (not a connection error)
    expect(error).toBeNull();
    expect(data).toBeDefined();
  });
});
