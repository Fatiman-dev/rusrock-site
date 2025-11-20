// client/src/api.js

const API_URL = "http://localhost:5000";

export async function registerUser(data) {
  const res = await fetch(`${API_URL}/api/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  return await res.json();
}

export async function loginUser(data) {
  const res = await fetch(`${API_URL}/api/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  return await res.json();
}

export async function addToFavorites(userId, albumId) {
  try {
    const res = await fetch("http://localhost:5000/api/favorite", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        user_id: userId,   // ✅ вот эти имена должны совпадать с сервером
        album_id: albumId
      }),
    });
    return await res.json();
  } catch (err) {
    console.error(err);
    return { success: false, error: "Ошибка сети" };
  }
}


export async function getFavorites(userId) {
  try {
    const res = await fetch(`http://localhost:5000/api/favorites/${userId}`);
    return await res.json();
  } catch (err) {
    console.error("Ошибка при получении избранных альбомов:", err);
    return [];
  }
}

export async function addReview(userId, albumId, text, rating) {
  const res = await fetch(`${API_URL}/api/reviews`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ user_id: userId, album_id: albumId, text, rating }),
  });
  return await res.json();
}

export async function getReviews() {
  const res = await fetch(`${API_URL}/api/reviews`);
  return await res.json();
}

export async function deleteReview(id, userId) {
  const res = await fetch(`${API_URL}/api/reviews/${id}/${userId}`, {
    method: "DELETE",
  });
  return await res.json();
}

// ===== Админ API =====
export async function getUsers(adminId) {
  const res = await fetch(`${API_URL}/api/users?admin_id=${adminId}`);
  return await res.json();
}

export async function deleteUser(userId, adminId) {
  const res = await fetch(`${API_URL}/api/users/${userId}?admin_id=${adminId}`, {
    method: "DELETE",
  });
  return await res.json();
}

export async function adminAddReview(albumId, text, rating, adminId) {
  const res = await fetch(`${API_URL}/api/admin/reviews?admin_id=${adminId}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ album_id: albumId, text, rating }),
  });
  return await res.json();
}

export async function adminDeleteReview(reviewId, adminId) {
  const res = await fetch(`${API_URL}/api/admin/reviews/${reviewId}?admin_id=${adminId}`, {
    method: "DELETE",
  });
  return await res.json();
}

// ===== Альбомы API =====
export async function getAlbums() {
  const res = await fetch(`${API_URL}/api/albums`);
  return await res.json();
}

export async function adminAddAlbum(albumData, adminId) {
  const res = await fetch(`${API_URL}/api/admin/albums?admin_id=${adminId}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(albumData),
  });
  return await res.json();
}

export async function adminUpdateAlbum(albumId, albumData, adminId) {
  const res = await fetch(`${API_URL}/api/admin/albums/${albumId}?admin_id=${adminId}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(albumData),
  });
  return await res.json();
}

export async function adminDeleteAlbum(albumId, adminId) {
  const res = await fetch(`${API_URL}/api/admin/albums/${albumId}?admin_id=${adminId}`, {
    method: "DELETE",
  });
  return await res.json();
}

export async function adminUploadAudio(file, adminId) {
  const formData = new FormData();
  formData.append("audio", file);
  const res = await fetch(`${API_URL}/api/admin/upload-audio?admin_id=${adminId}`, {
    method: "POST",
    body: formData,
  });
  return await res.json();
}
