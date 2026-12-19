const nodemailer = require("nodemailer"); // lib to send email
const hbs = require("nodemailer-express-handlebars");
const path = require("path");

exports.sendMail = (recipient, subject, text) => {
  try {
    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: process.env.SMTP_PORT,
      secure: true,
      auth: {
        user: process.env.SMTP_USERNAME,
        pass: process.env.SMTP_PASSWORD,
      },
    });

    const options = {
      from: process.env.SMTP_USERNAME,
      to: process.env.NODE_ENV === "dev" ? process.env.DEFAULT_MAIL : recipient,
      subject: subject,
      text: text,
    };

    transporter.sendMail(options, (err, info) => {
      if (err) throw err;
      return info;
    });
  } catch (error) {
    throw error;
  }
};

exports.sendMailWithTemplate = (
  recipient,
  templateVars,
  templateName,
  subject,
  attachments
) => {
  try {
    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: process.env.SMTP_PORT,
      secure: true,
      auth: {
        user: process.env.SMTP_USERNAME,
        pass: process.env.SMTP_PASSWORD,
      },
    });

    const options = {
      from: process.env.SMTP_USERNAME,
      to: process.env.NODE_ENV === "dev" ? process.env.DEFAULT_MAIL : recipient,
      subject: getSubjectForTemplate(templateName, subject),
      template: templateName,
      context: templateVars || {},
    };
    if(attachments) options.attachments = attachments;

    // Configuration du moteur de rendu Handlebars
    transporter.use(
      "compile",
      hbs({
        viewEngine: {
          extName: ".handlebars",
          partialsDir: path.resolve(__dirname, "..", "templates", "partials"), // Chemin vers les partiaux Handlebars
          layoutsDir: path.resolve(__dirname, "..", "templates", "layouts"), // Chemin vers les mises en page Handlebars
          defaultLayout: "main",
        },
        viewPath: path.resolve("templates"), // Chemin vers les modèles Handlebars
        extName: ".handlebars",
      })
    );

    transporter.sendMail(options, (err, info) => {
      if (err) console.error(err);
      return info;
    });
  } catch (error) {
    throw error;
  }
};

const getSubjectForTemplate = (template, subject) => {
  switch (template) {
    case "new-contact":
      return "Nouveau contact";
    case "new-sub":
      return "Merci pour votre inscription";
    case "new-password":
      return "Réinitialisation de votre mot de passe";
    case "contact-step":
      return "Facturation intermédiaires (palier de contacts atteint)";
    case "renewal":
      return "Renouvellement de votre abonnement";
    case "default-payment":
      return "Suspension de votre abonnement Kapflow - paiement échoué";
    case "to-admin":
      return subject || "Nouveau message depuis Kapflow";
    case "cancellation":
      return "Résiliation de votre abonnement";
    case "cancellation-regul":
      return "Régularisation suite à la résiliation de votre abonnement";
    case "new-account":
      return "Votre compte Kapflow a été créé";
    default:
      return "Nouveau contact";
  }
};
