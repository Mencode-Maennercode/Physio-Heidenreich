<?php
// Einmal-Aufräumskript (17.12.2026): löscht ungenutzte Pexels-Dateien aus dem Webroot und danach sich selbst.
if (($_GET['t'] ?? '') !== '8fed193aa0c1aa5dbc6491a9') { http_response_code(404); exit; }
$liste = [
    "media/bilder/flur-1024.avif",
    "media/bilder/flur-1024.webp",
    "media/bilder/flur-1600.avif",
    "media/bilder/flur-1600.webp",
    "media/bilder/flur-640.avif",
    "media/bilder/flur-640.webp",
    "media/bilder/flur.jpg",
    "media/bilder/hero.jpg",
    "media/bilder/landschaft-1024.avif",
    "media/bilder/landschaft-1024.webp",
    "media/bilder/landschaft-1600.avif",
    "media/bilder/landschaft-1600.webp",
    "media/bilder/landschaft-640.avif",
    "media/bilder/landschaft-640.webp",
    "media/bilder/landschaft.jpg",
    "media/bilder/licht-1024.avif",
    "media/bilder/licht-1024.webp",
    "media/bilder/licht-1600.avif",
    "media/bilder/licht-1600.webp",
    "media/bilder/licht-640.avif",
    "media/bilder/licht-640.webp",
    "media/bilder/licht.jpg",
    "media/bilder/sessel-1024.avif",
    "media/bilder/sessel-1024.webp",
    "media/bilder/sessel-1600.avif",
    "media/bilder/sessel-1600.webp",
    "media/bilder/sessel-640.avif",
    "media/bilder/sessel-640.webp",
    "media/bilder/sessel.jpg",
    "media/video/ablauf.mp4",
    "media/video/behandlung.mp4",
];
$ergebnis = [];
foreach ($liste as $rel) {
  $p = __DIR__ . '/' . $rel;
  if (strpos(realpath(dirname($p)) ?: '', __DIR__ . '/media') !== 0) { $ergebnis[$rel] = 'uebersprungen'; continue; }
  $ergebnis[$rel] = is_file($p) ? (@unlink($p) ? 'geloescht' : 'fehler') : 'fehlt';
}
@unlink(__FILE__);
header('Content-Type: application/json');
echo json_encode($ergebnis, JSON_PRETTY_PRINT);
