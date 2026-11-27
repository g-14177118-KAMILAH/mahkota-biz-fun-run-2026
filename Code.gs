const FOLDER_ID = '1q_JtOypuGsxvfCU5149F77uJqlXXQdKJ';

function doPost(e) {
  try {
    const raw = e && e.postData && e.postData.contents;
    if (!raw) return output({ok:false, message:'Tiada data diterima'});
    const data = JSON.parse(raw);

    // Terima JPEG sahaja.
    if (data.mimeType !== 'image/jpeg') {
      return output({ok:false, message:'Fail JPEG sahaja dibenarkan'});
    }
    if (!data.base64 || !data.fileName || !/\\.jpg$/i.test(data.fileName)) {
      return output({ok:false, message:'Nama fail atau data tidak sah'});
    }

    const bytes = Utilities.base64Decode(data.base64);
    // Semak tandatangan JPEG: FF D8 FF
    if (bytes.length < 3 || (bytes[0] & 255) !== 255 ||
        (bytes[1] & 255) !== 216 || (bytes[2] & 255) !== 255) {
      return output({ok:false, message:'Kandungan bukan JPEG yang sah'});
    }
    if (bytes.length > 15 * 1024 * 1024) {
      return output({ok:false, message:'Saiz gambar melebihi 15 MB'});
    }

    const folder = DriveApp.getFolderById(FOLDER_ID);
    const blob = Utilities.newBlob(bytes, 'image/jpeg', data.fileName);
    const file = folder.createFile(blob);
    return output({ok:true, fileName:file.getName(), fileId:file.getId()});
  } catch (err) {
    return output({ok:false, message:String(err)});
  }
}

function doGet() {
  return output({ok:true, message:'Pautan muat naik Mahkota Biz Fun Run 2026 aktif'});
}

function output(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}
