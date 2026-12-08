const API_BASE_URL = "http://127.0.0.1:8000";

export async function getDashboardSummary() {
  const response = await fetch(
    `${API_BASE_URL}/dashboard/summary`
  );

  if (!response.ok) {
    throw new Error("Failed to load dashboard summary");
  }

  return response.json();
}

export async function getDashboardDonations() {
  const response = await fetch(
    `${API_BASE_URL}/dashboard/donations`
  );

  if (!response.ok) {
    throw new Error("Failed to load dashboard donations");
  }

  return response.json();
}

export async function getDonors() {
  const response = await fetch(
    `${API_BASE_URL}/donors/`
  );

  if (!response.ok) {
    throw new Error("Failed to load donors");
  }

  return response.json();
}


export async function createDonor(donorData) {
  const response = await fetch(`${API_BASE_URL}/donors/`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(donorData),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.detail || "Failed to create donor"
    );
  }

  return data;
}



// UPDATE DONOR
export async function updateDonor(donorId, donorData) {
  const response = await fetch(
    `${API_BASE_URL}/donors/${donorId}`,
    {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(donorData),
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.detail || "Failed to update donor"
    );
  }

  return data;
}


// DELETE DONOR
export async function deleteDonor(donorId) {
  const response = await fetch(
    `${API_BASE_URL}/donors/${donorId}`,
    {
      method: "DELETE",
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.detail || "Failed to delete donor"
    );
  }

  return data;
}

