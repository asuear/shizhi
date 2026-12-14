(() => {
  const chunkSize = 5 * 1024 * 1024;
  const maxSize = 200 * 1024 * 1024;
  const maxCount = 5;
  const extensions = (
    'pdf txt md csv doc docx xls xlsx ppt pptx odt ods odp rtf ' +
    'jpg jpeg png gif webp heic mp3 wav m4a flac mp4 mov mkv webm ' +
    'zip rar 7z tar gz apk exe msi dmg'
  ).split(' ');
  const extension = name => name.split('.').pop().toLowerCase();
  const installer = name => ['apk','exe','msi','dmg'].includes(extension(name));
  const mime = 'application/octet-stream';

  function validate({name,size}) {
    if (typeof name !== 'string' || !name.trim() || name.length > 200 ||
        /[\u0000-\u001f\u007f<>:"/\\|?*\u202a-\u202e\u2066-\u2069]/.test(name)) {
      throw Error('文件名无效，请改用简短的文件名');
    }
    if (name.lastIndexOf('.') < 1 || !extensions.includes(extension(name))) {
      throw Error(`不支持「${name}」的格式，请查看支持的文件类型`);
    }
    if (!Number.isSafeInteger(size) || size < 1) throw Error(`「${name}」是空文件或大小无效`);
    if (size > maxSize) throw Error(`「${name}」超过 200 MB，请选择更小的文件`);
  }
  function validateList(items) {
    if (!Array.isArray(items) || items.length > maxCount) throw Error(`每篇教程最多上传 ${maxCount} 个附件`);
    const names = new Set();
    for (const item of items) {
      validate(item);
      const key = item.name.toLowerCase();
      if (names.has(key)) throw Error(`已有同名附件「${item.name}」，请先移除或重命名`);
      names.add(key);
    }
  }

  // A stored file is always scoped to one tutorial. Never accept an external download URL.
  function checkStored(id, item) {
    validate(item);
    if (typeof item.path !== 'string' || item.path.split('/')[0] !== id ||
        !/^[a-zA-Z0-9_-]{1,100}\/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/.test(item.path) ||
        !Array.isArray(item.hashes) || item.hashes.length !== Math.ceil(item.size/chunkSize) ||
        item.hashes.some(hash => !/^[0-9a-f]{64}$/.test(hash))) throw Error('附件信息无效，请联系管理员');
  }
  function paths(item) {
    return Array.from({length:Math.ceil(item.size/chunkSize)}, (_,i) => `${item.path}/${i}.bin`);
  }
  async function digest(blob) {
    const bytes = await crypto.subtle.digest('SHA-256', await blob.arrayBuffer());
    return Array.from(new Uint8Array(bytes), n => n.toString(16).padStart(2,'0')).join('');
  }

  // Limit parallel transfers and wait for in-flight requests before cleaning up a failed upload.
  async function transfer(item, action) {
    const parts = paths(item);
    const results = [];
    let next = 0, failure;
    async function worker() {
      while (!failure && next < parts.length) {
        const i = next++;
        try {
          results[i] = await action(parts[i], i);
        } catch (error) {
          failure = error;
        }
      }
    }
    await Promise.all([worker(),worker()]);
    if (failure) throw failure;
    return results;
  }

  async function upload(store, id, items, added, progress) {
    validateList(items);
    const result = [];
    const total = items.reduce((sum,item) => sum + (item.file ? item.size : 0),0);
    let sent = 0;
    for (const item of items) {
      if (!item.file) {
        checkStored(id,item);
        result.push(item);
        continue;
      }
      const {name,size,file} = item;
      if (!(file instanceof Blob) || size !== file.size) throw Error('请重新选择附件');
      const record = {name,size,path:`${id}/${crypto.randomUUID()}`};
      progress?.(sent,total);
      record.hashes = await transfer(record,async (key,i) => {
        const part = file.slice(i*chunkSize,(i+1)*chunkSize,mime);
        const hash = await digest(part);
        const {error} = await store.upload(key,part,{contentType:mime,upsert:false,cacheControl:'0'});
        if (error) throw Error(`附件「${name}」上传失败，${error.message || '请重试'}`);
        added.push(key);
        sent += part.size;
        progress?.(sent,total);
        return hash;
      });
      result.push(record);
    }
    return result;
  }

  async function download(store, id, item, progress) {
    checkStored(id,item);
    let received = 0;
    const parts = await transfer(item,async (key,i) => {
      const {data,error} = await store.download(key);
      if (error) throw Error('下载失败，请刷新教程后重试');
      if (data.size !== Math.min(chunkSize,item.size-i*chunkSize) || await digest(data) !== item.hashes[i]) {
        throw Error('文件校验失败，已停止下载，请重试');
      }
      received += data.size;
      progress?.(received,item.size);
      return data;
    });
    return new Blob(parts,{type:mime});
  }

  function save(blob, name) {
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = name;
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(link.href),60000);
  }


  // Attachment backups keep the JSON manifest small and the binary payloads
  // separate. Blob slices let the importer upload without decoding a huge string.
  const magic = 'SHIZHI2\n';
  const manifestLimit = 50 * 1024 * 1024;
  async function backup(items,downloadFile) {
    const payloads = [];
    for (const t of items) {
      for (const item of t.attachments || []) {
        payloads.push(await downloadFile(t.id,item));
        delete item.path;
      }
    }
    const format = payloads.length ? 'shizhi-v2' : 'shizhi-v1';
    const manifest = new Blob([JSON.stringify({format,tutorials:items},null,2)],{type:'application/json'});
    if (manifest.size > manifestLimit) throw Error('教程文字和图片超过 50 MB 备份上限');
    if (!payloads.length) return {blob:manifest,ext:'json'};
    const length = new DataView(new ArrayBuffer(4));
    length.setUint32(0,manifest.size);
    return {blob:new Blob([magic,length,manifest,...payloads],{type:mime}),ext:'shizhi'};
  }
  async function restore(file,validateImport) {
    const binary = await file.slice(0,magic.length).text() === magic;
    const start = binary ? magic.length+4 : 0;
    const length = binary ? new DataView(await file.slice(magic.length,start).arrayBuffer()).getUint32(0) : file.size;
    if (length > manifestLimit) throw Error('备份的文字和图片超过 50 MB');
    let offset = start+length;
    const data = JSON.parse(await file.slice(start,offset).text());
    if (data?.format !== (binary ? 'shizhi-v2' : 'shizhi-v1')) throw Error('备份格式无效');
    const items = validateImport({format:'shizhi-v1',tutorials:data.tutorials});
    for (const [i,t] of items.entries()) {
      const records = data.tutorials[i].attachments || [];
      validateList(records);
      t.attachments = [];
      for (const {name,size,hashes} of records) {
        if (offset+size > file.size || !Array.isArray(hashes) || hashes.length !== Math.ceil(size/chunkSize)) {
          throw Error('备份缺少完整的附件数据');
        }
        const part = file.slice(offset,offset+size,mime);
        for (let n=0; n<hashes.length; n++) {
          if (hashes[n] !== await digest(part.slice(n*chunkSize,(n+1)*chunkSize))) throw Error('备份附件校验失败');
        }
        offset += size;
        t.attachments.push({name,size,file:part});
      }
    }
    if (offset !== file.size) throw Error('备份文件大小不匹配');
    return items;
  }

  window.tutorialFiles = {extensions,installer,maxCount,validateList,checkStored,paths,upload,download,save,backup,restore};
})();
