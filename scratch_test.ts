async function checkSupabaseStatus() {
  const url = "https://cpznqvjnzoabgpqgemmj.supabase.co/rest/v1/";
  console.log(`Fetching Supabase REST API at: ${url}...`);
  try {
    const res = await fetch(url, {
      headers: {
        'apikey': "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImNwem5xdmpuem9hYmdwcWdlbW1qIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODExMTQ5NTUsImV4cCI6MjA5NjY5MDk1NX0.ssXMz6m9QunuvvJr6MAuc239GSmYNrW6eJfskP5fJuk"
      }
    });
    console.log(`HTTP Status: ${res.status} ${res.statusText}`);
    const text = await res.text();
    console.log("Response headers:", Object.fromEntries(res.headers.entries()));
    console.log("Response text:", text.slice(0, 300));
  } catch (err: any) {
    console.error("Fetch failed:", err.message);
  }
  process.exit(0);
}

checkSupabaseStatus();
