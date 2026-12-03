<?php
/**
 * Weddings Planner Portugal - form mailer.
 * Sends (1) the inquiry to the team and (2) a thank-you email to the client.
 * Settings come from a .env file (see .env.backend.example), ideally one folder above public_html.
 */

use Dotenv\Dotenv;
use PHPMailer\PHPMailer\Exception;
use PHPMailer\PHPMailer\PHPMailer;
use PHPMailer\PHPMailer\SMTP;

header('Content-Type: application/json; charset=utf-8');

function respond(int $code, bool $success, string $message): void
{
    http_response_code($code);
    echo json_encode(['success' => $success, 'message' => $message]);
    exit;
}

if (!is_file(__DIR__ . '/vendor/autoload.php')) {
    respond(500, false, 'The vendor folder is missing on the server');
}
require __DIR__ . '/vendor/autoload.php';

foreach ([dirname(__DIR__), __DIR__] as $dir) {
    if (is_file($dir . '/.env')) {
        Dotenv::createImmutable($dir)->safeLoad();
        break;
    }
}

function envValue(string $key, string $default = ''): string
{
    $value = $_ENV[$key] ?? $_SERVER[$key] ?? getenv($key);
    return ($value === false || $value === null || $value === '') ? $default : (string) $value;
}

$site_name   = 'Weddings Planner Portugal';
$site_domain = 'weddingsplannerportugal.com';
$smtp_user   = envValue('SMTP_USER');
$smtp_pass   = envValue('SMTP_PASS');
$admin_email = envValue('ADMIN_EMAIL', 'contact@' . $site_domain);
$from_email  = envValue('FROM_EMAIL', $smtp_user);

header('Access-Control-Allow-Origin: ' . envValue('ALLOWED_ORIGIN', 'https://www.' . $site_domain));
header('Access-Control-Allow-Methods: POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    exit;
}
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    respond(405, false, 'Method not allowed');
}
if ($smtp_user === '' || $smtp_pass === '') {
    respond(500, false, 'Server mail configuration is incomplete');
}

$data = json_decode((string) file_get_contents('php://input'), true);
if (!is_array($data)) {
    respond(400, false, 'No data received');
}

function field(array $data, string $key, string $default = ''): string
{
    $value = $data[$key] ?? '';
    $value = is_scalar($value) ? mb_substr(trim((string) $value), 0, 5000) : '';
    return $value === '' ? $default : $value;
}

function h(string $value): string
{
    return htmlspecialchars($value, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
}

$nameRaw    = field($data, 'contact_name');
$email      = filter_var(field($data, 'contact_email'), FILTER_VALIDATE_EMAIL) ?: '';
$serviceRaw = field($data, 'service_type', 'General Inquiry');

if ($nameRaw === '' || $email === '') {
    respond(422, false, 'Missing or invalid required fields (Name or Email)');
}

// The contact page sends the dialling code and the currency as separate fields.
$phoneRaw = field($data, 'contact_phone', 'N/A');
$dialCode = field($data, 'country_code');
if ($phoneRaw !== 'N/A' && $dialCode !== '' && $phoneRaw[0] !== '+') {
    $phoneRaw = "$dialCode $phoneRaw";
}
$budgetRaw = field($data, 'estimated_budget', 'N/A');
if ($budgetRaw !== 'N/A' && field($data, 'currency') !== '') {
    $budgetRaw .= ' (' . field($data, 'currency') . ')';
}

$name     = h($nameRaw);
$safeMail = h($email);
$phone    = h($phoneRaw);
$service  = h($serviceRaw);
$date     = h(field($data, 'preferred_date', 'TBD'));
$guests   = h(field($data, 'number_of_guests', 'N/A'));
$location = h(field($data, 'preferred_location', 'N/A'));
$budget   = h($budgetRaw);
$message  = nl2br(h(field($data, 'message', 'N/A')));

// Same look as the Morocco emails
$gold = '#d4af37';
$head = "
<meta charset='utf-8'>
<style>
    @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400;0,700;1,400&family=Inter:wght@300;400&display=swap');
    body { font-family: 'Inter', Arial, sans-serif; background-color: #fdfaf5; margin: 0; padding: 0; color: #1a1a1a; }
    .container { max-width: 600px; margin: 40px auto; background: #ffffff; padding: 60px 40px; border: 1px solid rgba(212,175,55,0.1); }
    .header { text-align: center; margin-bottom: 50px; }
    .logo { max-width: 140px; height: auto; }
    .divider { height: 1px; background: linear-gradient(to right, transparent, $gold, transparent); margin: 40px 0; opacity: 0.4; }
    .label { font-size: 10px; text-transform: uppercase; letter-spacing: 2.5px; color: $gold; margin-bottom: 8px; }
    .value { font-family: 'Playfair Display', Georgia, serif; font-size: 17px; margin-bottom: 25px; line-height: 1.6; color: #1a1a1a; }
    .footer { text-align: center; font-size: 11px; color: #999; margin-top: 50px; letter-spacing: 1.5px; text-transform: uppercase; }
    h1 { font-family: 'Playfair Display', Georgia, serif; font-weight: 400; letter-spacing: 3px; font-size: 26px; text-align: center; margin-bottom: 45px; text-transform: uppercase; }
    .quote { font-style: italic; color: $gold; margin-top: 20px; }
</style>";

$logo_path = __DIR__ . '/email-logo.png';
$logo = is_file($logo_path)
    ? "<img src='cid:logo_cid' class='logo' width='140' alt='$site_name'>"
    : '<strong>' . strtoupper($site_name) . '</strong>';

function newMail(string $host, string $user, string $pass, string $from, string $fromName, string $logoPath): PHPMailer
{
    $mail = new PHPMailer(true);
    $mail->isSMTP();
    $mail->Host       = $host;
    $mail->SMTPAuth   = true;
    $mail->Username   = $user;
    $mail->Password   = $pass;
    $mail->SMTPSecure = strtolower(envValue('SMTP_SECURE', 'ssl')) === 'tls' ? PHPMailer::ENCRYPTION_STARTTLS : PHPMailer::ENCRYPTION_SMTPS;
    $mail->Port       = (int) envValue('SMTP_PORT', '465');
    $mail->CharSet    = 'UTF-8';
    $mail->Timeout    = 20;
    $mail->SMTPDebug  = SMTP::DEBUG_OFF;
    $mail->setFrom($from, $fromName);
    $mail->isHTML(true);
    if (is_file($logoPath)) {
        $mail->addEmbeddedImage($logoPath, 'logo_cid', 'logo.png');
    }
    return $mail;
}

$smtp_host = envValue('SMTP_HOST', 'smtp.hostinger.com');

// 1. Inquiry to the team
try {
    $mail = newMail($smtp_host, $smtp_user, $smtp_pass, $from_email, $site_name, $logo_path);
    $mail->addAddress($admin_email);
    $mail->addReplyTo($email, $nameRaw);
    $mail->Subject = "PRIVATE INQUIRY: $nameRaw - $serviceRaw";
    $mail->Body = "<!DOCTYPE html><html><head>$head</head><body><div class='container'>
        <div class='header'>$logo</div>
        <h1>New Event Inquiry</h1>
        <div class='label'>Client Details</div>
        <div class='value'><strong>$name</strong><br>$safeMail<br>$phone</div>
        <div class='divider'></div>
        <div class='label'>Event Profile</div><div class='value'>$service</div>
        <div class='label'>Estimated Date</div><div class='value'>$date</div>
        <div class='label'>Guests</div><div class='value'>$guests</div>
        <div class='label'>Preferred Location</div><div class='value'>$location</div>
        <div class='label'>Estimated Budget</div><div class='value'>$budget</div>
        <div class='divider'></div>
        <div class='label'>Client's Vision</div><div class='value'>$message</div>
        <div class='footer'>$site_name • Internal Lead Notification</div>
    </div></body></html>";
    $mail->AltBody = "New inquiry\n\nName: $nameRaw\nEmail: $email\nPhone: $phoneRaw\nService: $serviceRaw\nDate: "
        . field($data, 'preferred_date', 'TBD') . "\nGuests: " . field($data, 'number_of_guests', 'N/A')
        . "\nLocation: " . field($data, 'preferred_location', 'N/A') . "\nBudget: $budgetRaw\n\n" . field($data, 'message', 'N/A');
    $mail->send();
} catch (Exception $e) {
    error_log('Inquiry email failed: ' . $e->getMessage());
    respond(500, false, 'Your request could not be sent. Please try again or contact us on WhatsApp.');
}

// Thank-you email texts, in the languages of the site
$texts = [
    'en' => [
        'subject' => "Thank You - We've Received Your Inquiry",
        'title'   => 'Thank You',
        'hello'   => 'Dear %s,',
        'intro'   => 'It was a pleasure to receive your inquiry. At Weddings Planner Portugal, we specialize in crafting extraordinary stories in the most magical corners of Portugal.',
        'next'    => 'Our team is carefully reviewing your vision, and we will reach out to you personally within the next 24 hours to schedule a consultation.',
        'quote'   => 'Luxury is in each detail, and magic is in the moment.',
    ],
    'fr' => [
        'subject' => 'Merci - Nous avons bien reçu votre demande',
        'title'   => 'Merci',
        'hello'   => 'Bonjour %s,',
        'intro'   => 'Nous avons eu le plaisir de recevoir votre demande. Chez Weddings Planner Portugal, nous créons des histoires extraordinaires dans les lieux les plus magiques du Portugal.',
        'next'    => 'Notre équipe étudie votre projet avec attention et vous contactera personnellement sous 24 heures pour convenir d’un rendez-vous.',
        'quote'   => 'Le luxe est dans chaque détail, la magie est dans l’instant.',
    ],
    'es' => [
        'subject' => 'Gracias - Hemos recibido su solicitud',
        'title'   => 'Gracias',
        'hello'   => 'Hola, %s:',
        'intro'   => 'Ha sido un placer recibir su solicitud. En Weddings Planner Portugal creamos historias extraordinarias en los rincones más mágicos de Portugal.',
        'next'    => 'Nuestro equipo está estudiando su proyecto con atención y se pondrá en contacto personalmente con usted en las próximas 24 horas para concertar una consulta.',
        'quote'   => 'El lujo está en cada detalle y la magia, en el momento.',
    ],
    'de' => [
        'subject' => 'Vielen Dank - Wir haben Ihre Anfrage erhalten',
        'title'   => 'Vielen Dank',
        'hello'   => 'Guten Tag %s,',
        'intro'   => 'wir haben uns sehr über Ihre Anfrage gefreut. Bei Weddings Planner Portugal gestalten wir außergewöhnliche Geschichten an den magischsten Orten Portugals.',
        'next'    => 'Unser Team sieht sich Ihre Wünsche sorgfältig an und meldet sich innerhalb von 24 Stunden persönlich bei Ihnen, um ein Beratungsgespräch zu vereinbaren.',
        'quote'   => 'Luxus steckt in jedem Detail, Magie liegt im Augenblick.',
    ],
    'it' => [
        'subject' => 'Grazie - Abbiamo ricevuto la tua richiesta',
        'title'   => 'Grazie',
        'hello'   => 'Ciao %s,',
        'intro'   => 'È stato un piacere ricevere la tua richiesta. Weddings Planner Portugal crea storie straordinarie negli angoli più magici del Portogallo.',
        'next'    => 'Il nostro team sta esaminando con cura il tuo progetto e ti contatterà personalmente entro 24 ore per fissare una consulenza.',
        'quote'   => 'Il lusso è in ogni dettaglio, la magia è nel momento.',
    ],
    'nl' => [
        'subject' => 'Bedankt - Wij hebben uw aanvraag ontvangen',
        'title'   => 'Bedankt',
        'hello'   => 'Beste %s,',
        'intro'   => 'Wat fijn dat wij uw aanvraag mochten ontvangen. Bij Weddings Planner Portugal creëren wij buitengewone verhalen op de meest magische plekken van Portugal.',
        'next'    => 'Ons team bekijkt uw wensen met zorg en neemt binnen 24 uur persoonlijk contact met u op om een gesprek in te plannen.',
        'quote'   => 'Luxe zit in elk detail, magie zit in het moment.',
    ],
];
$lang = strtolower(substr(field($data, 'language', 'en'), 0, 2));
$lang = isset($texts[$lang]) ? $lang : 'en';
$t = $texts[$lang];

// 2. Thank-you to the client. The team already has the inquiry, so a failure here is only logged.
try {
    $mail = newMail($smtp_host, $smtp_user, $smtp_pass, $from_email, $site_name, $logo_path);
    $mail->addAddress($email, $nameRaw);
    $mail->addReplyTo($admin_email, $site_name);
    $mail->Subject = $t['subject'];
    $mail->Body = "<!DOCTYPE html><html lang='$lang'><head>$head</head><body><div class='container' style='text-align:center;'>
        <div class='header'>$logo</div>
        <h1 style='color:$gold;'>{$t['title']}</h1>
        <p style='font-size:16px;line-height:1.8;'>" . sprintf($t['hello'], $name) . "</p>
        <p style='font-size:16px;line-height:1.8;margin-bottom:30px;'>{$t['intro']}</p>
        <p style='font-size:16px;line-height:1.8;'>{$t['next']}</p>
        <div class='divider'></div>
        <p class='quote'>&ldquo;{$t['quote']}&rdquo;</p>
        <div class='footer'><a href='https://www.$site_domain' style='color:#999;text-decoration:none;'>$site_domain</a></div>
    </div></body></html>";
    $mail->AltBody = sprintf($t['hello'], $nameRaw) . "\n\n{$t['intro']}\n\n{$t['next']}\n\n$site_name\nhttps://www.$site_domain";
    $mail->send();
} catch (Exception $e) {
    error_log('Thank-you email failed: ' . $e->getMessage());
}

respond(200, true, 'Emails sent successfully');
