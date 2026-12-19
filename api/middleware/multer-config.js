const multer = require('multer');

const maxFileSize = 1024 * 1024 * 5; // 5MB

const uploadFiles = (fields) => {

	const storage = multer.diskStorage({

		destination: function (req, file, cb) {
			cb(null, 'public/uploads/')
		},
		filename: function (req, file, cb) {

			if (!file) return cb();

			const extension = file.mimetype.split('/')[1];

			const randomNumber = Math.floor(Math.random() * 10000) + 1;

			const filename = `kapfile${randomNumber}_${Date.now()}.${extension}`;

			cb(null, filename)

			// get protocol
			const isSecure = req.headers['x-forwarded-proto'] === 'https';
			const protocol = isSecure ? 'https' : 'http';

			// generate url
			const url = `${protocol}://${req.get('host')}/uploads/${filename}`;

			const fieldName = file.fieldname;

			const idx = fields.findIndex(field => field.name === fieldName);

			if (idx < 0) return cb();

			if (fields[idx].maxCount === 1) req.body[fieldName] = url;

			if (fields[idx].maxCount === 1) req.body[fieldName] = url;
			else {
				req.body[fieldName] = req.body[fieldName] || [];
				req.body[fieldName].push(url);
			}

		}
	})

	const upload = multer({
		storage: storage,
		limits: {
			fileSize: maxFileSize,
		}
	}).fields(fields);

	return function (req, res, next) {
		upload(req, res, function (err) {
			if (err instanceof multer.MulterError) {
				if (err.code === 'LIMIT_FILE_SIZE') return res.status(400).json({ message: `File too large! Max size: ${maxFileSize / (1024 * 1024)} Mo` });
				if (err.code === 'LIMIT_FILE_COUNT') return res.status(400).json({ message: `Too many files! ` });
				return res.status(400).json({ message: err.message });
			} else if (err) {
				return res.status(400).json({ message: err.message });
			}
			return next();
		})
	}
}

module.exports = uploadFiles;
