import LegalDocument, { Ext, Mail, Tel } from "@/components/legal/LegalDocument";
import { siteConfig } from "@/data/site";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  path: "/datenschutz",
  title: "Datenschutzerklärung | TONN",
  description: "Datenschutzerklärung von Andreas Tonn Versicherungen: Hosting, Einwilligung und Cookies, Kontaktformular, Google-Dienste, Speicherdauer und Ihre Rechte.",
});

export default function Page() {
  const { contact } = siteConfig;
  return (
    <LegalDocument title="Datenschutzerklärung – Andreas Tonn Versicherungen (tonn-versicherung.de)">
      <h2 id="verantwortlicher">1. Verantwortlicher und Kontakt</h2>
      <p>
        Verantwortlich im Sinne der Datenschutz-Grundverordnung (DSGVO) für diese Website ist Andreas Tonn Versicherungen, Inhaber Andreas Tonn, Sessendrupweg 54, 48161 Münster.
      </p>
      <p>
        Telefon: <Tel href={contact.phoneHref}>{contact.phone}</Tel> (mobil) · <Tel href={contact.phoneSecondaryHref}>{contact.phoneSecondary}</Tel> (Festnetz) · E-Mail: <Mail>{contact.email}</Mail> · Website: <Ext>www.tonn-versicherung.de</Ext>
      </p>
      <p>
        Die Website läuft auf einem Server der Hetzner Online GmbH, Industriestraße 25, 91710 Gunzenhausen (siehe Abschnitt 3). Für die Datenverarbeitung in unserer Beratungs- und Vermittlungstätigkeit sind wir selbst verantwortlich.
      </p>

      <h2 id="datenschutzbeauftragter">2. Datenschutzbeauftragter</h2>
      <p>
        Wir haben keinen Datenschutzbeauftragten benannt, weil dies nach Art. 37 DSGVO und § 38 BDSG für uns nicht erforderlich ist. Ansprechpartner für alle Fragen zum Datenschutz ist Andreas Tonn unter den Kontaktdaten in Abschnitt 1.
      </p>

      <h2 id="hosting">3. Hosting, Betreiber der Website, Server-Logfiles und Verschlüsselung</h2>
      <p>
        <strong>Hosting.</strong> Hoster der Website ist die Hetzner Online GmbH, Industriestraße 25, 91710 Gunzenhausen. Der Server steht in einem Rechenzentrum in Falkenstein (Deutschland). Die Seiten werden von uns auf diesem Server betrieben und ausgeliefert. Mit dem Hoster besteht ein Vertrag zur Auftragsverarbeitung nach Art. 28 DSGVO, der am 20.10.2026 im Kundenkonto des Hosters abgeschlossen wurde.</p>
      <p>
        <strong>Server-Logfiles.</strong> Bei jedem Aufruf der Website protokolliert der Webserver (Nginx) technische Daten: gekürzte IP-Adresse, Datum und Uhrzeit, aufgerufene Seite (Pfad ohne Parameter), Statuscode, übertragene Datenmenge, Browser- und Betriebssystem-Angabe (User-Agent) und Antwortzeit. Die IP-Adresse wird dabei gekürzt gespeichert (bei IPv4 ist das letzte Zahlenfeld auf 0 gesetzt, bei IPv6 werden nur die ersten drei Blöcke gespeichert). Anfragen, die der Server lediglich weiterleitet (zum Beispiel von http:// auf https:// oder von www auf die Hauptadresse), sowie Fehler werden in einem allgemeinen Server-Protokoll mit vollständiger IP-Adresse erfasst. Das ist technisch nötig, um die Seiten auszuliefern, den stabilen Betrieb sicherzustellen und Angriffe abzuwehren. Rechtsgrundlage ist Art. 6 Abs. 1 lit. f DSGVO (berechtigtes Interesse an einem sicheren und funktionsfähigen Webangebot). Die Logfiles werden nicht mit anderen Daten zusammengeführt. Sie werden täglich rotiert; die Archive bleiben 14 Tage erhalten und werden danach gelöscht. Inhalte des Kontaktformulars stehen nicht in diesen Logfiles.</p>
      <p>
        <strong>Verschlüsselung.</strong> Die Website wird über HTTPS (TLS) ausgeliefert, damit Ihre Eingaben auf dem Übertragungsweg geschützt sind.
      </p>

      <h2 id="cookies">4. Cookies, ähnliche Technologien und Einwilligung (§ 25 TDDDG)</h2>
      <p>
        <strong>Was geregelt ist.</strong> Nach § 25 des Telekommunikation-Digitale-Dienste-Datenschutz-Gesetzes (TDDDG) dürfen wir Informationen auf Ihrem Endgerät (zum Beispiel Computer, Smartphone oder Tablet) nur speichern oder von dort auslesen, wenn Sie vorher eingewilligt haben. Das betrifft Cookies und ähnliche Technologien. Ohne Ihre Einwilligung ist dies nur erlaubt, wenn es technisch unbedingt erforderlich ist, damit Sie die Website nutzen können (§ 25 Abs. 2 Nr. 2 TDDDG).
      </p>
      <p>
        <strong>Technisch erforderliche Zugriffe.</strong> Dazu gehören zum Beispiel die Speicherung Ihrer Cookie-Auswahl und Funktionen für Sicherheit und Stabilität der Website. Sie benötigen keine Einwilligung. Die damit verbundene Datenverarbeitung beruht auf Art. 6 Abs. 1 lit. f DSGVO (berechtigtes Interesse an einem sicheren und funktionsfähigen Webangebot).
      </p>
      <p>
        <strong>Zugriffe nur mit Ihrer Einwilligung.</strong> Die folgenden Dienste setzen wir nur ein, wenn Sie vorher über das Einwilligungsbanner zugestimmt haben (§ 25 Abs. 1 TDDDG, Art. 6 Abs. 1 lit. a DSGVO): Google Analytics zur Reichweitenmessung (Abschnitt 7), Cookies und Werbe-Kennungen des Google Tag Managers mit Google Ads (Abschnitt 7a) und Google Maps zur Anzeige der Karte (Abschnitt 8) sowie die Besuchsstatistik für unser Team (siehe unten, Besuchsmeldung über Telegram). Zur technischen Erkennung des Google Tag Managers vor Ihrer Entscheidung siehe Abschnitt 7a.
      </p>
      <p>Bis zu Ihrer Zustimmung, nach einer Ablehnung und nach einem Widerruf werden diese Dienste nicht geladen und es werden keine Daten an Google übermittelt.</p>
      <p>
        <strong>Besuchsmeldung an unser Team (Telegram).</strong> Wenn Sie im Einwilligungsbanner dem Dienst „Besuchsstatistik“ zugestimmt haben, erstellt Ihr Browser eine kurze Übersicht Ihres Besuchs und sendet sie an unseren Server, der sie als Nachricht über den Messenger-Dienst Telegram an unser Team weitergibt. Die Übersicht enthält die aufgerufenen Seiten mit dem zeitlichen Abstand, die Art angeklickter Kontaktmöglichkeiten (zum Beispiel „Telefon“ oder „E-Mail“, nicht die Nummer oder Adresse), die Domain der Seite, von der Sie gekommen sind, die Sprache, die Browserfamilie und das Betriebssystem, die Bildschirmgröße sowie Datum und Uhrzeit. Wir übermitteln dabei keine IP-Adresse, keinen Standort, keine Eingaben in Formulare und keine Cookie-Kennungen; in Ihrem Browser wird dafür nichts gespeichert. Zweck ist, zu verstehen, welche Seiten genutzt werden und wie wir die Website verbessern können. Rechtsgrundlage ist Ihre Einwilligung (Art. 6 Abs. 1 lit. a DSGVO, § 25 Abs. 1 TDDDG). Sie können sie jederzeit mit Wirkung für die Zukunft über den Link „Cookie-Einstellungen“ im Seitenfuß widerrufen; ohne Einwilligung und nach einem Widerruf wird nichts gemeldet. Empfänger ist Telegram als Betreiber des Messenger-Dienstes; eine Verarbeitung außerhalb der EU und des EWR ist möglich (Abschnitt 9). Zusätzlich erhalten wir eine kurze Nachricht über Telegram, wenn Sie das Kontaktformular absenden. Sie enthält nur das gewählte Thema und die Herkunft der Anfrage aus festen Auswahllisten (zum Beispiel die Seite, von der Sie das Formular geöffnet haben), aber weder Ihren Namen noch Ihre Kontaktdaten oder Ihren Nachrichtentext. Rechtsgrundlage dafür ist Art. 6 Abs. 1 lit. f DSGVO (berechtigtes Interesse an der zeitnahen Bearbeitung von Anfragen).
      </p>
      <p>
        <strong>Ihre Wahl.</strong> Sie können im Banner zustimmen, ablehnen oder die Auswahl für einzelne Dienste treffen. Die Kategorie „Statistik“ (Google Analytics) ist standardmäßig ausgeschaltet; Google Analytics und Google Maps entscheiden Sie unabhängig voneinander. Wenn Sie ablehnen, können Sie die Website weiterhin nutzen. Die Karte wird dann nicht angezeigt; Sie können sie dort mit der Schaltfläche „Karte laden“ nachträglich freigeben. Damit willigen Sie ausschließlich in Google Maps ein, nicht in Google Analytics. Ihre Entscheidung wird als Nachweis der Einwilligung gespeichert (siehe nächster Absatz).
      </p>
      <p>
        <strong>Einwilligungsverwaltung (Usercentrics).</strong> Für das Einwilligungsbanner nutzen wir die Consent-Management-Plattform der Usercentrics GmbH, Sendlinger Straße 7, 80331 München (Usercentrics). Usercentrics handelt dabei als Auftragsverarbeiter in unserem Auftrag; nach Angabe von Usercentrics ist die Auftragsverarbeitungsvereinbarung nach Art. 28 DSGVO Bestandteil des mit Usercentrics geschlossenen Vertrags.
      </p>
      <p>
        <strong>Welche Daten dabei übermittelt werden.</strong> Beim Aufruf der Website lädt Ihr Browser das Banner-Skript und die Banner-Einstellungen von Servern von Usercentrics. Dabei wird technisch bedingt Ihre IP-Adresse an Usercentrics übertragen; ebenso beim Abruf einer kleinen Bilddatei (1×1 Pixel) von app.usercentrics.eu, die Ihr Browser 30 Minuten zwischenspeichert. Beim Seitenaufruf und beim Speichern Ihrer Auswahl sendet Ihr Browser außerdem an den Einwilligungsdienst von Usercentrics insbesondere eine technische Kennung (Controller-ID), die Art des Vorgangs (zum Beispiel Seitenaufruf oder Änderung der Auswahl), die Sprache des Banners, die Kennung und Version der Banner-Einstellungen sowie Ihre Auswahl je Dienst in kodierter Form. Zweck ist der Nachweis Ihrer Einwilligung (Art. 7 Abs. 1 DSGVO), Rechtsgrundlage ist Art. 6 Abs. 1 lit. c DSGVO.
      </p>
      <p>
        <strong>Wie lange und wo gespeichert wird.</strong> Zu unterscheiden sind zwei Speicherorte. Beim Einwilligungsprotokoll von Usercentrics werden die Einwilligungsdaten nach Angabe von Usercentrics ein Jahr gespeichert. Unabhängig davon legt Ihr Browser Ihre Auswahl im lokalen Speicher (Local Storage, Einträge „ucData“ und „ucString“) ab, damit sie bei späteren Besuchen berücksichtigt wird und das Banner nicht jedes Mal erneut erscheint. Dieser lokale Eintrag hat keine eigene Ablauffrist im Browser und bleibt bis zum Löschen in den Einstellungen Ihres Browsers erhalten. Unabhängig davon ist in den Einstellungen des Banners hinterlegt, dass das Banner nach 366 Tagen seit Ihrer letzten Auswahl erneut angezeigt wird, damit Sie Ihre Auswahl bestätigen oder ändern können.
      </p>
      <p>
        <strong>Verarbeitung in der EU, Unterauftragsverarbeiter.</strong> Nach Angabe von Usercentrics findet die Verarbeitung der Einwilligungsdaten in der Europäischen Union bzw. im Europäischen Wirtschaftsraum statt. Als Unterauftragsverarbeiter nennt Usercentrics unter anderem die Google Cloud EMEA Ltd. (Irland, Hosting), die Hetzner Online GmbH (Deutschland) und die BUNNY WAY d.o.o. (Slowenien, Content Delivery Network). Für etwaige Datenübermittlungen in die USA im Zusammenhang mit Google Cloud nennt Usercentrics Standardvertragsklauseln (siehe auch Abschnitt 9). Weitere Informationen: <Ext>https://usercentrics.com/privacy-policy/</Ext>
      </p>
      <p>
        <strong>Widerruf.</strong> Sie können Ihre Einwilligung jederzeit mit Wirkung für die Zukunft ändern oder widerrufen, über den Link „Cookie-Einstellungen“ im Seitenfuß. Dort öffnen sich die Einstellungen, in denen Sie die Einwilligung für Google Analytics und für Google Maps jeweils getrennt ausschalten können. Nach dem Widerruf lädt unsere Website die Karte nicht mehr, sendet keine Messdaten mehr an Google Analytics und entfernt die Analytics-Cookies; es werden keine neuen Anfragen an die jeweiligen Dienste gesendet. Bereits erfolgte Datenübermittlungen werden dadurch nicht rückgängig gemacht; die Rechtmäßigkeit der bis dahin erfolgten Verarbeitung bleibt unberührt.
      </p>
      <p>
        <strong>Browser-Einstellungen.</strong> Zusätzlich können Sie Cookies in den Einstellungen Ihres Browsers blockieren oder löschen. Dann sind einzelne Funktionen der Website möglicherweise eingeschränkt.
      </p>

      <h2 id="kontakt">5. Kontaktaufnahme per Formular, E-Mail und Telefon</h2>
      <p>
        <strong>Kontaktformular.</strong> Wenn Sie das Formular nutzen, verarbeiten wir Ihren Namen, Ihre E-Mail-Adresse, Ihre Telefonnummer, Ihre Nachricht und Ihren Kontaktwunsch (E-Mail oder Rückruf). Wir verwenden diese Angaben nur, um Ihre Anfrage zu bearbeiten und mit Ihnen in Kontakt zu treten. Rechtsgrundlage ist Art. 6 Abs. 1 lit. b DSGVO, wenn Ihre Anfrage auf einen Vertrag oder vorvertragliche Maßnahmen zielt, im Übrigen Art. 6 Abs. 1 lit. f DSGVO (berechtigtes Interesse an der Beantwortung von Anfragen). Mit dem Absenden bestätigen Sie die Kenntnisnahme dieser Erklärung. Die Formulardaten werden über den Server des Hosters (Abschnitt 3) verarbeitet und mit Hilfe des E-Mail-Dienstes Resend (siehe unten) als E-Mail an uns übermittelt.
      </p>
      <p>
        <strong>E-Mail-Versand über Resend.</strong> Beim Absenden des Formulars übergibt unser Server Ihre Angaben (Name, E-Mail-Adresse, gegebenenfalls Telefonnummer, Nachricht, gewähltes Thema und Kontaktwunsch) an den E-Mail-Dienst Resend, der daraus die Benachrichtigung an uns versendet. Anbieter ist Plus Five Five, Inc. (Resend), 2261 Market Street #5039, San Francisco, CA 94114, USA. Resend verarbeitet die Daten in unserem Auftrag. Nach Angaben des Anbieters finden die Verarbeitung überwiegend in den USA statt und sind Standardvertragsklauseln der EU-Kommission sowie das EU-US Data Privacy Framework Bestandteil des Auftragsverarbeitungsvertrags (siehe Abschnitt 9). Mit Resend besteht ein Vertrag zur Auftragsverarbeitung nach Art. 28 DSGVO, der Bestandteil der Nutzungsbedingungen von Resend ist. Rechtsgrundlage sind dieselben wie beim Formular (Art. 6 Abs. 1 lit. b bzw. lit. f DSGVO). Nach Angaben des Anbieters speichert Resend E-Mail-Inhalte und Versandprotokolle 30 Tage, Sicherungskopien weitere sieben Tage.
      </p>
      <p>
        <strong>Technischer Ablauf des Formulars.</strong> Das Formular sendet Ihre Eingaben ausschließlich an unseren eigenen Server (nicht an Dritte im Browser), setzt keine Cookies und verwendet kein CAPTCHA. Zum Schutz vor automatisierten Anfragen gibt es ein verstecktes Feld und eine Begrenzung der Anfragen je IP-Adresse (zehn Minuten, nur im Arbeitsspeicher des Servers, ohne Speicherung auf der Festplatte). Der Server prüft die Angaben und leitet sie per E-Mail an eine fest hinterlegte Empfängeradresse bei uns weiter. Er speichert Kontaktanfragen weder in einer Datenbank noch in Dateien; Fehlermeldungen im Betriebsprotokoll enthalten keine Formulardaten. Auf den englischen und russischen Seiten legt der Browser nach dem erfolgreichen Absenden einen technischen Zeitstempel ohne Personenbezug im Session Storage ab, damit die Dankeseite angezeigt werden kann; er endet mit dem Schließen des Browser-Tabs. Unser E-Mail-Eingang für die Domain tonn-versicherung.de läuft über Server der STRATO GmbH, Otto-Ostrowski-Straße 7, 10249 Berlin (E-Mail- und DNS-Dienst).
      </p>
      <p>
        <strong>E-Mail und Telefon.</strong> Schreiben oder rufen Sie uns an, speichern wir Ihre Angaben und Ihre Nachricht zur Bearbeitung der Anfrage. Die Rechtsgrundlagen sind dieselben wie beim Formular.
      </p>
      <p>Wir löschen Kontaktanfragen, sobald sie erledigt sind und keine gesetzliche Aufbewahrungspflicht entgegensteht (siehe Abschnitt 10).</p>

      <h2 id="termin">5a. Online-Terminbuchung</h2>
      <p>
        <strong>Welche Daten wir verarbeiten.</strong> Wenn Sie über die Seite „Online-Termin“ einen Termin wählen, verarbeiten wir Ihren Namen, Ihre Telefonnummer, Ihre E-Mail-Adresse, den gewählten Termin (Datum und Uhrzeit), die Art des Gesprächs (Kurzgespräch oder Beratungsgespräch), Ihre optionale Mitteilung, den Status des Termins sowie die Zeitpunkte der Reservierung, Ihrer Bestätigung und einer späteren Änderung. Bitte machen Sie in der Mitteilung keine Angaben zu Ihrer Gesundheit. Gesundheitsdaten besprechen wir erst im persönlichen Gespräch (Abschnitt 6).
      </p>
      <p>
        <strong>Ablauf.</strong> Nach dem Absenden ist die gewählte Zeit für eine begrenzte Frist (in der Regel 30 Minuten; sie steht in der E-Mail) für Sie reserviert. Wir senden Ihnen eine E-Mail mit einem signierten, einmal nutzbaren Link. Erst wenn Sie den Termin darüber bestätigen, ist er vereinbart. Andernfalls verfällt die Reservierung und die Zeit wird wieder angeboten. Am Tag vor dem Termin erinnern wir Sie per E-Mail. Die Bestätigung und die Erinnerung enthalten einen signierten Link, mit dem Sie den Termin bis zu seinem Beginn absagen können. Erst Ihr Klick auf die Schaltfläche auf der geöffneten Seite sagt ab. Danach speichern wir den Termin als abgesagt, einschließlich Zeitpunkt und der Angabe, dass Sie abgesagt haben, senden Ihnen und uns eine E-Mail und bieten die Zeit wieder an.
      </p>
      <p>
        <strong>Zweck und Rechtsgrundlage.</strong> Wir verwenden die Angaben nur, um Ihren Termin zu planen, Ihnen die Nachricht zum Bestätigen, die Terminbestätigung mit Kalenderdatei, eine Erinnerung und gegebenenfalls eine Nachricht zur Absage oder Verschiebung zu senden und das Gespräch vorzubereiten. Rechtsgrundlage ist Art. 6 Abs. 1 lit. b DSGVO (vorvertragliche Maßnahmen auf Ihre Anfrage), im Übrigen Art. 6 Abs. 1 lit. f DSGVO (berechtigtes Interesse an einer geordneten Terminvergabe und am Schutz vor Missbrauch).
      </p>
      <p>
        <strong>Speicherung und Löschung.</strong> Anders als beim Kontaktformular speichern wir Termine in einer Datenbank auf unserem Server (Abschnitt 3), damit belegte Zeiten nicht doppelt vergeben werden. Die Datenbank liegt nicht öffentlich im Netz. Die Einträge, auch nicht bestätigte, werden nach Ablauf von zwölf Monaten seit der Reservierung bzw. seit dem Termin automatisch gelöscht, sofern Sie nicht Kunde werden und gesetzliche Aufbewahrungspflichten gelten (Abschnitt 10). Sie können jederzeit die vorzeitige Löschung verlangen.
      </p>
      <p>
        <strong>Empfänger.</strong> Alle E-Mails zur Terminbuchung versenden wir über den Dienst Resend (Abschnitt 5): an Sie die Nachrichten zum Bestätigen, zur Bestätigung, zur Erinnerung und zu Änderungen, an uns nach Ihrer Bestätigung die Angaben zum Termin. Die Links in unserer E-Mail zum Verschieben oder Absagen sind nur für uns bestimmt und signiert. Die Seiten und die Datenbank betreibt unser Hoster (Abschnitt 3). Wenn Sie einen Termin bestätigen oder absagen, erhalten wir außerdem eine Push-Benachrichtigung auf unsere eigenen Geräte. Sie enthält die Art des Gesprächs, Datum, Uhrzeit und Ihren Namen. Zugestellt wird sie über den Push-Dienst des jeweiligen Geräts bzw. Browsers (zum Beispiel Apple, Google, Mozilla oder Microsoft), auch mit Servern in den USA; der Inhalt ist dabei verschlüsselt, sodass der Dienst ihn nicht lesen kann. Rechtsgrundlage ist Art. 6 Abs. 1 lit. f DSGVO (berechtigtes Interesse, Änderungen im Terminkalender rechtzeitig zu erfahren). Außerdem senden wir nach Ihrer Bestätigung eine kurze Meldung an unser Team über den Messenger Telegram (Abschnitt 4). Sie enthält nur die Art des Gesprächs sowie Datum und Uhrzeit, keinen Namen und keine Kontaktdaten. Rechtsgrundlage ist Art. 6 Abs. 1 lit. f DSGVO (berechtigtes Interesse, neue Termine rechtzeitig zu erfahren); Telegram kann Daten auch außerhalb der EU verarbeiten. Wünschen Sie ein Videogespräch, erhalten Sie den Zugang von uns per E-Mail. Für den jeweils genutzten Videodienst gelten dessen Datenschutzhinweise.
      </p>
      <p>
        <strong>Technischer Schutz und Statistik.</strong> Zum Schutz vor automatisierten Anfragen gibt es ein verstecktes Feld und eine Begrenzung der Anfragen je IP-Adresse (im Arbeitsspeicher). Damit niemand viele Zeiten gleichzeitig blockiert, sind höchstens zwei offene Reservierungen je E-Mail-Adresse und je IP-Adresse möglich. Dazu speichern wir während der Reservierung einen nicht umkehrbaren Prüfwert (Hashwert) Ihrer IP-Adresse; er wird mit Ihrer Bestätigung oder kurz nach Ablauf der Reservierung gelöscht. Das Formular setzt keine Cookies. Nur wenn Sie in die Webanalyse eingewilligt haben (Abschnitt 7), senden wir an Google Analytics das Ereignis „termin_angefragt“, ohne Name, E-Mail-Adresse, Telefonnummer und ohne Terminangaben.
      </p>

      <h2 id="beratung">6. Beratung und Vermittlung, auch von Gesundheitsdaten</h2>
      <p>
        Wenn Sie sich von uns beraten lassen oder uns beauftragen, verarbeiten wir über die Website hinaus weitere Daten: Stammdaten, Kontaktdaten, Beruf, Einkommens- und Vermögensverhältnisse, bestehende Verträge sowie Ihre Wünsche und Bedürfnisse. Bei Kranken-, Berufsunfähigkeits- oder Unfallversicherungen gehören dazu auch Gesundheitsdaten.
      </p>
      <p>Zwecke sind die Beratung, der Vergleich von Angeboten, die Vermittlung und Betreuung von Verträgen, die gesetzlich vorgeschriebene Dokumentation und die Unterstützung im Schadenfall.</p>
      <p>Rechtsgrundlagen sind</p>
      <ul>
        <li>Art. 6 Abs. 1 lit. b DSGVO für die Durchführung des Beratungs- und Vermittlungsverhältnisses und vorvertraglicher Maßnahmen,</li>
        <li>
          Art. 6 Abs. 1 lit. c DSGVO für gesetzliche Pflichten, etwa nach §§ 61 ff. VVG, der Versicherungsvermittlungsverordnung, der Finanzanlagenvermittlungsverordnung, der Immobiliardarlehensvermittlungsverordnung, dem Geldwäschegesetz sowie nach Handels- und Steuerrecht,
        </li>
        <li>
          Art. 9 Abs. 2 lit. a in Verbindung mit Art. 6 Abs. 1 lit. a DSGVO für Gesundheitsdaten. Dafür holen wir vorher Ihre ausdrückliche, gesonderte Einwilligung ein, die Sie jederzeit mit Wirkung für die Zukunft widerrufen können.
        </li>
      </ul>
      <p>
        Empfänger Ihrer Daten sind, soweit für den Zweck erforderlich, die von Ihnen gewählten Versicherungsunternehmen, Banken und sonstigen Produktgeber. Diese verarbeiten Ihre Daten als eigene Verantwortliche und informieren Sie selbst. Weitere Empfänger sind unsere Dienstleister, zum Beispiel die Betreuungs- und Verbundgesellschaft VFM-Service GmbH, der Alte Leipziger – Hallesche Konzern (ALH-Konzern) und die eingesetzte Verwaltungssoftware keasy. Mit ihnen bestehen, soweit erforderlich, Verträge zur Auftragsverarbeitung.
      </p>

      <h2 id="analytics">7. Webanalyse (Google Analytics)</h2>
      <p>
        <strong>Dienst und Anbieter.</strong> Mit Ihrer Einwilligung nutzen wir Google Analytics 4 (Google Analytics) der Google Ireland Limited, Gordon House, Barrow Street, Dublin 4, Irland. Wir möchten verstehen, welche Seiten besucht werden, und die Website verbessern. Nach Angabe von Google verarbeitet Google die Daten dabei als Auftragsverarbeiter; die Datenverarbeitungsbedingungen von Google für Google Analytics sind für unser Konto akzeptiert.
      </p>
      <p>
        <strong>Rechtsgrundlage und Ihre Wahl.</strong> Rechtsgrundlage ist Ihre Einwilligung (Art. 6 Abs. 1 lit. a DSGVO, § 25 Abs. 1 TDDDG). Im Banner gehört der Dienst zur Kategorie „Statistik“ und ist standardmäßig ausgeschaltet. Ohne Ihre Zustimmung, nach einer Ablehnung und nach einem Widerruf wird Google Analytics nicht geladen; es werden dann keine Daten an Google übermittelt, auch keine anonymen Messsignale.
      </p>
      <p>
        <strong>Welche Daten verarbeitet werden.</strong> Nach Ihrer Zustimmung sendet Ihr Browser bei jedem Seitenaufruf an Google: Adresse und Titel der aufgerufenen Seite (ohne Parameter nach dem Fragezeichen und ohne Fragmentteil), die zuvor besuchte Seite, den Zeitpunkt, die Sprache des Browsers, die Bildschirmauflösung, Angaben zu Browser, Gerät und Betriebssystem, eine zufällig vergebene Kennung (Client-ID) und Sitzungsangaben. Nach Angabe von Google werden IP-Adressen in Google Analytics 4 nicht protokolliert oder gespeichert. Zusätzlich erfassen wir folgende Ereignisse, jeweils nur mit Ihrer Einwilligung: das erfolgreiche Absenden des Kontaktformulars, eine Anfrage über das Online-Terminformular, den Klick auf einen Telefonlink und auf einen E-Mail-Link, den Klick auf eine Schaltfläche, die zum Kontaktformular führt, sowie im PKV-Check den Start, den Abschluss und den Klick auf die Terminbuchung. Beim Absenden des Kontaktformulars und beim Klick auf eine Schaltfläche zum Kontaktformular übermitteln wir außerdem, soweit vorhanden, feste Listenwerte zum Zusammenhang der Anfrage: das Thema (zum Beispiel private Krankenversicherung oder Berufsunfähigkeit), die Zielgruppe (zum Beispiel Beamte oder Angestellte), das Anliegen (Beratung, Prüfung eines Angebots oder Tarifprüfung), die Region (Münster oder Düsseldorf) und die Seite, von der die Anfrage kommt. Wir übermitteln keine Namen, E-Mail-Adressen, Telefonnummern, Nachrichten oder sonstigen Formulareingaben, keine Terminangaben, nicht den Inhalt der angeklickten Telefon- oder E-Mail-Links und keine Antworten aus dem PKV-Check. Die Antworten im PKV-Check bleiben in Ihrem Browser; wir speichern sie nicht und übermitteln sie weder an uns noch an Dritte.
      </p>
      <p>
        <strong>Unsere Einstellungen.</strong> Diese Angaben betreffen nur Google Analytics 4. In unserem Google-Analytics-Konto sind Google Signals ausgeschaltet, es besteht keine Verknüpfung mit Google Ads, die Personalisierung von Werbung ist für alle Regionen ausgeschaltet, und die Nutzer-ID-Funktion ist ausgeschaltet. Die Messung mit Google Analytics 4 erfolgt ohne Verknüpfung zu Google Ads. Werbung und Remarketing über Google Ads (Conversion-Messung, Nutzerlisten) beschreiben wir getrennt in Abschnitt 7a; die Daten aus Google Analytics 4 werden dafür nicht verwendet.
      </p>
      <p>
        <strong>Detaillierte Standort- und Gerätedaten.</strong> Google Analytics 4 erfasst ergänzend Daten wie Stadt und Region (aus der gekürzten IP-Adresse), Gerätetyp, Betriebssystem, Browser und Bildschirmauflösung. Wir verwenden diese Daten nur für die Reichweitenmessung.
      </p>
      <p>
        <strong>Cookies und Speicherdauer.</strong> Google Analytics setzt zwei Cookies auf Ihrem Gerät (Domain dieser Website): „_ga“ (unterscheidet Besucher) und „_ga_&lt;Container-ID&gt;“ (hält den Sitzungsstatus). Die Laufzeit beider Cookies beträgt 400 Tage; Browser können sie früher begrenzen. Die in Google Analytics gespeicherten Ereignis- und Nutzerdaten werden nach unserer Einstellung zur Datenspeicherung nach zwei Monaten gelöscht; Standardberichte mit aggregierten Daten sind davon nach Angabe von Google weitgehend nicht betroffen.
      </p>
      <p>
        <strong>Empfänger und Übermittlung.</strong> Empfänger ist die Google Ireland Limited; nach der Dienstbeschreibung von Usercentrics kommen auch die Alphabet Inc. und die Google LLC in Betracht. Nach Angabe von Google werden Daten von Nutzern aus der EU über Domains und Server in der EU erhoben. Eine Übermittlung in Drittländer, nach der Dienstbeschreibung von Usercentrics in die USA, nach Singapur, Chile und Taiwan, ist möglich; Grundlage sind der Angemessenheitsbeschluss zum EU-US Data Privacy Framework, soweit der Empfänger zertifiziert ist, sonst Standardvertragsklauseln (Abschnitt 9).
      </p>
      <p>
        <strong>Widerruf.</strong> Sie können Ihre Einwilligung jederzeit mit Wirkung für die Zukunft über den Link „Cookie-Einstellungen“ im Seitenfuß widerrufen (Abschnitt 4). Danach werden keine weiteren Daten an Google Analytics gesendet, und die Website entfernt die Analytics-Cookies. Bereits erfolgte Übermittlungen werden dadurch nicht rückgängig gemacht; die Rechtmäßigkeit der bis dahin erfolgten Verarbeitung bleibt unberührt. Weitere Informationen: <Ext>https://policies.google.com/privacy</Ext>
      </p>

      <h2 id="tagmanager">7a. Google Tag Manager, Google Ads (Conversion-Messung und Remarketing) und Google Analytics 4</h2>
      <p>
        <strong>Dienst und Anbieter.</strong> Mit Ihrer Einwilligung setzen wir den Google Tag Manager der Google Ireland Limited, Gordon House, Barrow Street, Dublin 4, Irland, ein. Über ihn werden Google Ads (Conversion-Messung und Remarketing) und Google Analytics 4 ausgeführt. Zu Google Analytics siehe auch Abschnitt 7.
      </p>
      <p>
        <strong>Zwecke.</strong>
      </p>
      <ul>
        <li>Conversion-Messung für Google Ads: Wir werten aus, ob eine Anzeige zu einer Kontaktaufnahme geführt hat (Absenden des Kontaktformulars, Klick auf einen Telefonlink).</li>
        <li>Remarketing: Wir zeigen Anzeigen an Besucher, die unsere Website besucht haben. Dafür werden Listen von Nutzern gebildet.</li>
        <li>Reichweitenmessung und Analyse der Nutzung der Website mit Google Analytics 4 (Seitenaufrufe, Interaktionen, Herkunft des Besuchs).</li>
      </ul>
      <p>
        <strong>Welche Daten verarbeitet werden.</strong> Nach Ihrer Einwilligung können an Google insbesondere übermittelt werden: Ihre IP-Adresse (bei Google Analytics 4 nach Angabe von Google nicht dauerhaft gespeichert; Daten von Nutzern aus der EU werden nach Angabe von Google über Server in der EU verarbeitet), Geräte- und Browserdaten, die aufgerufenen Seiten, Klicks und Ereignisse (ohne Inhalte aus dem Kontaktformular), Werbe-Klick-Kennungen sowie Kennungen in Cookies und vergleichbaren Online-Kennungen.
      </p>
      <p>
        <strong>Cookies und Speicherdauer.</strong> Je nach Dienst werden nach Ihrer Einwilligung unter anderem folgende Cookies gesetzt: „_ga“ und „_ga_&lt;Container-ID&gt;“ (Google Analytics; Speicherdauer 400 Tage, siehe Abschnitt 7) sowie „_gcl_au“ (Google Ads, Conversion-Messung; Speicherdauer 90 Tage).
      </p>
      <p>
        <strong>Rechtsgrundlage und Ihre Wahl.</strong> Rechtsgrundlage ist Ihre Einwilligung über das Einwilligungsbanner (Art. 6 Abs. 1 lit. a DSGVO, § 25 Abs. 1 TDDDG). Der Google Tag Manager wird beim Aufruf der Website geladen, damit Google Ads die Conversion-Messung technisch erkennen kann. Dabei gilt der Google Consent Mode: Bis zu Ihrer Einwilligung, nach einer Ablehnung und nach einem Widerruf sind Speichern und Auslesen von Cookies und Werbe-Kennungen (Werbung, Nutzerdaten für Werbung, Personalisierung, Analyse) auf „verweigert“ gestellt, Werbe-Klick-Kennungen werden geschwärzt, und Remarketing-Listen werden nicht befüllt. Technisch bedingt übermittelt Ihr Browser beim Laden des Tag Managers Ihre IP-Adresse und Browserdaten an Google; Google-Tags können außerdem cookielose Signale senden, die keine Cookie-Kennungen enthalten. Rechtsgrundlage für diese technische Übermittlung ist Art. 6 Abs. 1 lit. f DSGVO (berechtigtes Interesse an einer zuverlässigen Conversion-Messung für unsere Werbung). Cookies (zum Beispiel „_gcl_au“), Werbe-Kennungen und Remarketing setzen wir weiterhin nur mit Ihrer Einwilligung (Art. 6 Abs. 1 lit. a DSGVO, § 25 Abs. 1 TDDDG). Sie können der Verarbeitung nach Art. 21 DSGVO widersprechen (Abschnitt 11).
      </p>
      <p>
        <strong>Empfänger und Übermittlung.</strong> Empfänger ist die Google Ireland Limited. Eine Übermittlung von Daten in die USA ist möglich; Grundlage ist der Angemessenheitsbeschluss der EU-Kommission zum EU-US Data Privacy Framework, soweit der Empfänger zertifiziert ist, sonst Standardvertragsklauseln (Abschnitt 9).
      </p>
      <p>
        <strong>Widerruf.</strong> Sie können Ihre Einwilligung jederzeit mit Wirkung für die Zukunft über den Link „Cookie-Einstellungen“ im Seitenfuß widerrufen (Abschnitt 4). Bereits erfolgte Verarbeitungen bleiben rechtmäßig. Weitere Informationen: <Ext>https://policies.google.com/privacy</Ext>
      </p>

      <h2 id="maps">8. Google Maps, Google-Bewertungen und externe Links</h2>
      <p>
        <strong>Google Maps.</strong> Die Karte wird erst geladen, wenn Sie im Einwilligungsbanner zugestimmt haben. Dann übermittelt Ihr Browser unter anderem Ihre IP-Adresse und Angaben zur Nutzung der Karte an die Google Ireland Limited, Gordon House, Barrow Street, Dublin 4, Irland. Daten können in die USA übermittelt werden (siehe Abschnitt 9). Rechtsgrundlage ist Art. 6 Abs. 1 lit. a DSGVO. Weitere Informationen: <Ext>https://policies.google.com/privacy</Ext>
      </p>
      <p>
        <strong>Google-Bewertungen (Places API).</strong> Auf der Startseite zeigen wir die Gesamtbewertung, die Anzahl der Bewertungen und einzelne Rezensionen aus unserem Google-Unternehmensprofil. Dafür ruft unser Server die Google Places API der Google Ireland Limited, Gordon House, Barrow Street, Dublin 4, Irland, ab. Der Abruf erfolgt von Server zu Server. Ihr Browser baut dafür keine Verbindung zu Google auf, Ihre IP-Adresse wird dabei nicht an Google übermittelt. Angezeigt werden die bei Google öffentlich veröffentlichten Angaben der Rezensentinnen und Rezensenten (Anzeigename, Bewertung, Text, Zeitangabe). Wir aktualisieren sie in regelmäßigen Abständen und speichern sie dafür kurzzeitig auf unserem Server. Rechtsgrundlage ist Art. 6 Abs. 1 lit. f DSGVO (berechtigtes Interesse an einer transparenten Darstellung von Kundenbewertungen). Wenn Sie einem Link zu Google folgen (zum Beispiel zu allen Bewertungen oder zur Routenplanung), verlassen Sie unsere Website, und es gelten die Bestimmungen von Google. Weitere Informationen: <Ext>https://policies.google.com/privacy</Ext>
      </p>
      <p>
        <strong>Externe Links.</strong> Wir verlinken auf andere Seiten, zum Beispiel auf Google (Karte, Routenplanung, Bewertungen) sowie in unseren Ratgeber-Beiträgen auf Quellen von Behörden und Verbänden wie BaFin, Bundesgesundheitsministerium, Deutsche Rentenversicherung und Verbraucherzentrale. Mit dem Klick verlassen Sie unsere Website. Für diese Seiten gelten die Datenschutzerklärungen der jeweiligen Betreiber, auf die wir keinen Einfluss haben.
      </p>

      <h2 id="empfaenger">9. Empfänger und Übermittlung in Drittländer</h2>
      <p>
        Empfänger Ihrer Daten sind je nach Anlass der technische Betreiber der Website, die Versicherer und Produktgeber, die in Abschnitt 6 genannten Dienstleister, der E-Mail-Dienst Resend (Abschnitte 5 und 5a), Google (Abschnitte 7, 7a und 8), Usercentrics und Telegram (Abschnitt 4) sowie, soweit gesetzlich vorgeschrieben, Behörden.
      </p>
      <p>
        Eine Übermittlung in Länder außerhalb der EU und des EWR kommt in den USA in Betracht: bei Google nur nach Ihrer Einwilligung (Google Analytics, Cookies und Werbe-Kennungen des Google Tag Managers mit Google Ads, Google Maps), beim Laden des Google Tag Managers ohne Einwilligung auf Grundlage von Art. 6 Abs. 1 lit. f DSGVO (Abschnitt 7a) und bei Resend, wenn Sie das Kontaktformular absenden. Grundlage ist jeweils der Angemessenheitsbeschluss der EU-Kommission zum EU-US Data Privacy Framework vom 10. Juli 2023, soweit der Anbieter zertifiziert ist, sonst sind es Standardvertragsklauseln. Bei Usercentrics findet die Verarbeitung nach dessen Angabe in der EU statt; für etwaige Übermittlungen in die USA im Zusammenhang mit dem Unterauftragsverarbeiter Google Cloud nennt Usercentrics Standardvertragsklauseln (Abschnitt 4). Bei Telegram (Besuchsmeldung nur nach Ihrer Einwilligung und Meldung zu einer Kontaktanfrage ohne Namen und Kontaktdaten, Abschnitt 4) ist eine Verarbeitung außerhalb der EU und des EWR möglich; es werden keine IP-Adresse und keine Kontaktdaten übermittelt.
      </p>

      <h2 id="speicherdauer">10. Speicherdauer</h2>
      <p>Wir speichern personenbezogene Daten nur so lange, wie es für den jeweiligen Zweck erforderlich ist oder das Gesetz es verlangt.</p>
      <ul>
        <li>Server-Logfiles: siehe Abschnitt 3.</li>
        <li>
          Kontaktanfragen ohne Vertrag: sechs Monate nach Abschluss der Anfrage.
        </li>
        <li>
          Beratungsdokumentation und Vertragsunterlagen: für die Dauer der Betreuung und danach entsprechend den gesetzlichen Aufbewahrungsfristen (nach Handelsgesetzbuch und Abgabenordnung sechs, acht bzw. zehn Jahre, weitere Fristen nach Geldwäsche- und Vermittlerrecht).
        </li>
        <li>Online-Terminbuchung: zwölf Monate ab Reservierung bzw. Termin, danach automatische Löschung; nicht bestätigte Reservierungen verfallen nach Ablauf der in der E-Mail genannten Frist (Abschnitt 5a).</li>
        <li>Kontaktformular: keine Speicherung auf unserem Server; beim E-Mail-Dienst Resend nach Angabe des Anbieters 30 Tage (Abschnitt 5).</li>
        <li>Google Analytics: Ereignis- und Nutzerdaten zwei Monate; Cookies „_ga“ und „_ga_&lt;Container-ID&gt;“ 400 Tage (Abschnitt 7).</li>
        <li>Google Tag Manager, Google Ads: Cookie „_gcl_au“ 90 Tage (Abschnitt 7a).</li>
        <li>Einwilligungsprotokoll bei Usercentrics: nach Angabe des Anbieters ein Jahr.</li>
        <li>Lokale Auswahl im Browser (Local Storage): keine eigene Ablauffrist im Browser; Sie können den Eintrag jederzeit in Ihrem Browser löschen oder über die Cookie-Einstellungen ändern. Das Banner wird nach 366 Tagen seit Ihrer letzten Auswahl erneut angezeigt (Abschnitt 4).</li>
      </ul>

      <h2 id="rechte">11. Ihre Rechte</h2>
      <p>Sie haben gegenüber uns folgende Rechte in Bezug auf Ihre personenbezogenen Daten:</p>
      <ul>
        <li>Auskunft über die gespeicherten Daten und deren Verarbeitung (Art. 15 DSGVO),</li>
        <li>Berichtigung unrichtiger Daten (Art. 16 DSGVO),</li>
        <li>Löschung, wenn die Voraussetzungen des Art. 17 DSGVO vorliegen,</li>
        <li>Einschränkung der Verarbeitung (Art. 18 DSGVO),</li>
        <li>Herausgabe der von Ihnen bereitgestellten Daten in einem gängigen, maschinenlesbaren Format (Art. 20 DSGVO),</li>
        <li>Widerruf einer erteilten Einwilligung mit Wirkung für die Zukunft (Art. 7 Abs. 3 DSGVO).</li>
      </ul>
      <p>
        <strong>Widerspruchsrecht.</strong> Sie können aus Gründen, die sich aus Ihrer besonderen Situation ergeben, jederzeit der Verarbeitung Ihrer Daten widersprechen, die wir auf Art. 6 Abs. 1 lit. f DSGVO stützen (Art. 21 Abs. 1 DSGVO). Wir verarbeiten die Daten dann nicht mehr, es sei denn, wir können zwingende schutzwürdige Gründe nachweisen oder die Verarbeitung dient der Geltendmachung, Ausübung oder Verteidigung von Rechtsansprüchen. Werden Ihre Daten für Direktwerbung verarbeitet, können Sie dem jederzeit ohne Angabe von Gründen widersprechen (Art. 21 Abs. 2 DSGVO).
      </p>
      <p>Zur Ausübung Ihrer Rechte genügt eine formlose Nachricht an die Kontaktdaten in Abschnitt 1.</p>

      <h2 id="beschwerde">12. Beschwerderecht bei der Aufsichtsbehörde</h2>
      <p>
        Sie können sich bei einer Datenschutz-Aufsichtsbehörde beschweren, wenn Sie meinen, dass wir Ihre Daten rechtswidrig verarbeiten (Art. 77 DSGVO). Für uns zuständig ist die Landesbeauftragte für Datenschutz und Informationsfreiheit Nordrhein-Westfalen, Kavalleriestraße 2–4, 40213 Düsseldorf, Telefon 0211 38424-0, E-Mail <Mail>poststelle@ldi.nrw.de</Mail>, Internet <Ext>www.ldi.nrw.de</Ext>. Sie können sich auch an die Aufsichtsbehörde an Ihrem Wohnort oder Arbeitsplatz wenden.
      </p>

      <h2 id="bereitstellung">13. Bereitstellung von Daten, automatisierte Entscheidungen</h2>
      <p>
        Sie können unsere Website nutzen, ohne uns personenbezogene Daten mitzuteilen. Für eine Beratung, Vermittlung oder einen Vertragsabschluss benötigen wir bestimmte Angaben von Ihnen, teils auch aufgrund gesetzlicher Pflichten. Ohne diese Angaben können wir die Leistung nicht erbringen.
      </p>
      <p>Wir treffen keine ausschließlich automatisierten Entscheidungen im Sinne des Art. 22 DSGVO und betreiben kein Profiling.</p>

      <h2 id="email">14. E-Mail-Kommunikation</h2>
      <p>
        E-Mails, die unverschlüsselt über das Internet verschickt werden, können von Dritten mitgelesen oder verändert werden. Bitte senden Sie uns deshalb keine Gesundheitsdaten, Kontodaten oder Ausweiskopien per E-Mail. Für sensible Unterlagen nutzen Sie bitte den Postweg oder besprechen Sie sie mit uns persönlich oder telefonisch.
      </p>

      <h2 id="stand">15. Stand und Änderungen</h2>
      <p>
        Diese Datenschutzerklärung hat den Stand Dezember 2026. Wir passen sie an, wenn sich unsere Website, unsere Dienste oder die Rechtslage ändern. Die jeweils aktuelle Fassung finden Sie auf dieser Seite.
      </p>
    </LegalDocument>
  );
}
