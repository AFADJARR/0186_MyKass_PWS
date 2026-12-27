const idParam = {
  name: "id",
  in: "path",
  required: true,
  schema: { type: "integer" },
};
const cariParam = { name: "search", in: "query", schema: { type: "string" } };

function op(
  tag,
  summary,
  { body, params = [], publik = false, status = 200 } = {},
) {
  const hasil = {
    tags: [tag],
    summary,
    parameters: params,
    responses: {
      [status]: { description: "Berhasil" },
      400: { description: "Data tidak valid" },
      401: {
        description: publik ? "Kredensial tidak valid" : "Token tidak valid",
      },
      ...(!publik && { 403: { description: "Tidak punya akses" } }),
      404: { description: "Tidak ditemukan" },
      409: { description: "Data bentrok atau masih dipakai" },
    },
  };
  if (publik) hasil.security = [];
  if (body) {
    hasil.requestBody = {
      required: true,
      content: {
        "application/json": { schema: { type: "object", example: body } },
      },
    };
  }
  return hasil;
}

function crud(tag, path, contoh) {
  return {
    [path]: {
      get: op(tag, `Daftar dan cari ${tag}`, { params: [cariParam] }),
      post: op(tag, `Tambah ${tag}`, { body: contoh, status: 201 }),
    },
    [`${path}/{id}`]: {
      get: op(tag, `Detail ${tag}`, { params: [idParam] }),
      put: op(tag, `Ubah ${tag}`, { params: [idParam], body: contoh }),
      delete: op(tag, `Hapus ${tag}`, { params: [idParam] }),
    },
  };
}

module.exports = { op, crud, idParam, cariParam };
