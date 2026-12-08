import multer from "multer";

const acceptedMimeTypes = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
]);

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 2 * 1024 * 1024,
    files: 1,
  },
  fileFilter: (req, file, callback) => {
    if (!acceptedMimeTypes.has(file.mimetype)) {
      callback(new Error("Upload a JPG, PNG, or WebP image."));
      return;
    }
    callback(null, true);
  },
});

const supportAttachment = (req, res, next) => {
  upload.single("attachment")(req, res, (error) => {
    if (!error) {
      next();
      return;
    }

    if (error instanceof multer.MulterError) {
      const status = error.code === "LIMIT_FILE_SIZE" ? 413 : 400;
      res.status(status).json({
        success: false,
        message:
          error.code === "LIMIT_FILE_SIZE"
            ? "Image attachments must be 2 MB or smaller."
            : "Only one image may be attached to a message.",
      });
      return;
    }

    res.status(400).json({
      success: false,
      message: error.message || "Unable to process the image attachment.",
    });
  });
};

export default supportAttachment;
