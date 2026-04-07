'use strict'

let Minio  = require('minio');
let json   = require('../../../Traits/ApiResponser');

/*
|--------------------------------------------------------------------------
| Upload Controller
|--------------------------------------------------------------------------
|
| This controller handles all image upload attachments in the application.
| Files are stored in MinIO (S3-compatible) object storage.
|
*/

/*
|--------------------------------------------------------------------------
| MinIO Client (lazy)
|--------------------------------------------------------------------------
| Only instantiated when minio_endpoint is configured. Calling
| getMinioClient() when env vars are absent returns null and the
| o.upload handler responds with a clear error instead of crashing.
|
*/

let _minioClient = null;

function getMinioClient() {
  if (_minioClient) return _minioClient;

  if (!process.env.minio_endpoint) return null;

  let BUCKET = process.env.minio_bucket;

  _minioClient = new Minio.Client({
    endPoint:  process.env.minio_endpoint,
    port:      443,
    useSSL:    true,
    accessKey: process.env.minio_access_key,
    secretKey: process.env.minio_secret_key,
  });

  let publicReadPolicy = JSON.stringify({
    Version: '2012-10-17',
    Statement: [{
      Effect:    'Allow',
      Principal: { AWS: ['*'] },
      Action:    ['s3:GetObject'],
      Resource:  [`arn:aws:s3:::${BUCKET}/*`],
    }],
  });

  _minioClient.bucketExists(BUCKET, function(err, exists) {
    if (err) { console.error('[MinIO] bucketExists error:', err); return; }

    function applyPolicy() {
      _minioClient.setBucketPolicy(BUCKET, publicReadPolicy, function(pErr) {
        if (pErr) console.error('[MinIO] setBucketPolicy error:', pErr);
        else console.log(`[MinIO] Public-read policy applied to "${BUCKET}"`);
      });
    }

    if (!exists) {
      _minioClient.makeBucket(BUCKET, '', function(mkErr) {
        if (mkErr) { console.error('[MinIO] makeBucket error:', mkErr); return; }
        console.log(`[MinIO] Bucket "${BUCKET}" created`);
        applyPolicy();
      });
    } else {
      applyPolicy();
    }
  });

  return _minioClient;
}

let o = {}

o.upload = function(req, res) {

  const client = getMinioClient();

  if (!client) {
    return json.errorResponse(res, 'MinIO storage is not configured.', 503);
  }

  if (!req.file) {
    return json.errorResponse(res, 'No file attached!', 404);
  }

  let BUCKET    = process.env.minio_bucket;
  let extension = req.body.extension ? req.body.extension : 'jpg';
  let filename  = Date.now() + '.' + extension;
  let mimetype  = req.file.mimetype || 'application/octet-stream';

  client.putObject(BUCKET, filename, req.file.buffer, req.file.size, { 'Content-Type': mimetype }, function(err) {

    if (err) {
      console.log(err);
      return json.errorResponse(res, 'Upload to storage failed!');
    }

    let fileUrl = 'https://' + process.env.minio_endpoint + '/' + BUCKET + '/' + filename;

    json.successResponse(res, { target: fileUrl });
  });
};

/*
|--------------------------------------------------------------------------
| Local Upload
|--------------------------------------------------------------------------
| POST /api/v1/upload
| Saves a file to public/uploads/ via multer diskStorage and returns
| the publicly accessible URL. Used when MinIO is not configured.
|
*/

o.localUpload = function(req, res) {

  if (!req.file) {
    return json.errorResponse(res, 'No file attached!', 404);
  }

  let fileUrl = `${process.env.APP_URL}/public/uploads/${req.file.filename}`;

  json.successResponse(res, { target: fileUrl });
};

module.exports = o;
