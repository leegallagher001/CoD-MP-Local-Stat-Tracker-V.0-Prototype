// SAVED ENTRIES (saved-entries.html)
// This script runs automatically because the page includes this file with the
// defer attribute. It requests all saved matches from the local JSON server.

// Send a GET request to the "match-entries" collection in db.json.
fetch("http://localhost:3000/match-entries", {
  // GET retrieves data; it does not create, change, or delete entries.
  method: "GET",
  // Tell the server that this request uses JSON as its data format.
  headers: {
    "Content-Type": "application/json"
  }
})
  // This callback receives the HTTP response returned by the server.
  .then(response => {
    // A status outside the 2xx range (for example, 404 or 500) is an error.
    if (!response.ok) {
      throw new Error(`Data retrieval failed: ${response.status}`);
    }
    // Convert the response body from JSON text into a JavaScript array.
    return response.json();
  })
  // This callback receives the parsed array of saved match entries.
  .then(data => {
    // Log the entries to the browser console until the page's entry display
    // is implemented.
    console.log("Retrieved entries:", data);

    const savedEntries = document.getElementById("saved-entries");

    data.forEach((savedEntry, index) => {
        const matchEntry = document.createElement("div");

        let matchEntryTestMessage = document.createElement("h4");
        matchEntryTestMessage.innerText = `This Is Entry ${index}`;
        matchEntry.appendChild(matchEntryTestMessage);

        savedEntries.appendChild(matchEntry)
    })
  })
  // If the request or any earlier response step fails, log a clear error.
  .catch(err => console.error("Error:", err));

