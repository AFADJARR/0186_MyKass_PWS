const idParam = {
  name: "id",
  in: "path",
  required: true,
  schema: { type: "integer" },
};
const cariParam = { name: "search", in: "query", schema: { type: "string" } };

// bentuk schema dari contoh data
function skema(v) {
  if (Array.isArray(v)) return { type: "array", items: skema(v[0]) };
  if (v === null) return { type: "string", nullable: true };
  if (typeof v === "object") {
    const properties = Object.fromEntries(
      Object.entries(v).map(([k, isi]) => [k, skema(isi)]),
    );
    return { type: "object", properties };
  }
  return { type: typeof v === "number" ? "integer" : typeof v };
}

const isi = (contoh, schema = skema(contoh)) => ({
  "application/json": { schema, example: contoh },
});
const galat = (description) => ({
  description,
  content: isi({ pesan: description }),
});

function op(
  tag,
  summary,
  {
    body,
    opsional = [],
    hasil,
    params = [],
    publik = false,
    status = 200,
  } = {},
) {
  const data = {
    tags: [tag],
    summary,
    parameters: params,
    responses: {
      [status]: { description: "Berhasil", content: isi(hasil) },
      400: galat("Data tidak valid"),
      401: galat(publik ? "Kredensial tidak valid" : "Token tidak valid"),
      ...(!publik && { 403: galat("Tidak punya akses") }),
      404: galat("Tidak ditemukan"),
      409: galat("Data bentrok atau masih dipakai"),
      500: galat("Terjadi kesalahan pada server"),
    },
  };
  if (publik) data.security = [];
  if (body) {
    const required = Object.keys(body).filter((k) => !opsional.includes(k));
    data.requestBody = {
      required: true,
      content: isi(body, { ...skema(body), required }),
    };
  }
  return data;
}

function crud(
  tag,
  path,
  { body, item, itemBaru = item, opsional = [], opsionalUbah = opsional },
) {
  return {
    [path]: {
      get: op(tag, `Daftar dan cari ${tag}`, {
        params: [cariParam],
        hasil: [item],
      }),
      post: op(tag, `Tambah ${tag}`, {
        body,
        opsional,
        hasil: itemBaru,
        status: 201,
      }),
    },
    [`${path}/{id}`]: {
      get: op(tag, `Detail ${tag}`, { params: [idParam], hasil: item }),
      put: op(tag, `Ubah ${tag}`, {
        params: [idParam],
        body,
        opsional: opsionalUbah,
        hasil: item,
      }),
      delete: op(tag, `Hapus ${tag}`, {
        params: [idParam],
        hasil: { pesan: `${tag} berhasil dihapus` },
      }),
    },
  };
}

module.exports = { op, crud, idParam, cariParam };
