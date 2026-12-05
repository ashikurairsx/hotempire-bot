const TelegramBot = require("node-telegram-bot-api");
const express = require("express");
const path = require("path");

const TOKEN = process.env.BOT_TOKEN;
const PORT = process.env.PORT || 3000;
const RENDER_URL = process.env.RENDER_URL;

// ─── CHANNELS TO JOIN ─────────────────────────────────────
const CHANNELS = [
  { name: "🔱 Mafia Cyber World", url: "https://t.me/mafia_cyber_world", id: "@mafia_cyber_world" },
  { name: "⚡ FXA DARK Backup", url: "https://t.me/FXA_DARKBackup", id: "@FXA_DARKBackup" },
  { name: "👤 Owner Facebook", url: "https://www.facebook.com/profile.php?id=61596403274813", id: null },
];

// ─── EXPRESS ──────────────────────────────────────────────
const app = express();
app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

app.get("/", (req, res) => res.send("Mafia Cyber Bot LIVE ⚡"));

const server = app.listen(PORT, () => {
  console.log(`⚡ Server live on port ${PORT}`);

  const bot = new TelegramBot(TOKEN, { webHook: false });

  bot.setWebHook(`${RENDER_URL}/bot${TOKEN}`)
    .then(() => console.log("✅ Webhook set"))
    .catch(err => console.error("❌ Webhook:", err.message));

  app.post(`/bot${TOKEN}`, (req, res) => {
    bot.processUpdate(req.body);
    res.sendStatus(200);
  });

  // ─── CHECK CHANNEL MEMBERSHIP ─────────────────────────
  async function checkMembership(userId) {
    const telegramChannels = CHANNELS.filter(c => c.id !== null);
    for (const ch of telegramChannels) {
      try {
        const member = await bot.getChatMember(ch.id, userId);
        if (["left", "kicked"].includes(member.status)) return false;
      } catch (e) {
        // if bot not admin in channel, skip check
        continue;
      }
    }
    return true;
  }

  // ─── KEYBOARDS ────────────────────────────────────────
  const joinKeyboard = {
    reply_markup: {
      inline_keyboard: [
        [{ text: "🔱 Mafia Cyber World তে যোগ দাও", url: "https://t.me/mafia_cyber_world" }],
        [{ text: "⚡ FXA DARK Backup তে যোগ দাও", url: "https://t.me/FXA_DARKBackup" }],
        [{ text: "👤 Owner Facebook Follow করো", url: "https://www.facebook.com/profile.php?id=61596403274813" }],
        [{ text: "✅ যোগ দিয়েছি -- Verify করো", callback_data: "verify" }],
      ],
    },
  };

  const mainMenuKeyboard = {
    reply_markup: {
      inline_keyboard: [
        // ROW 1
        [
          { text: "🌐 নেটওয়ার্ক স্ক্যান", callback_data: "menu_network" },
          { text: "🔍 OSINT টুলস", callback_data: "menu_osint" },
        ],
        // ROW 2
        [
          { text: "🕷️ ওয়েব হ্যাকিং", callback_data: "menu_web" },
          { text: "🔑 পাসওয়ার্ড ক্র্যাক", callback_data: "menu_password" },
        ],
        // ROW 3
        [
          { text: "💣 এক্সপ্লয়েট DB", callback_data: "menu_exploit" },
          { text: "🔭 রিকনেসেন্স", callback_data: "menu_recon" },
        ],
        // ROW 4
        [
          { text: "📡 ওয়্যারলেস হ্যাক", callback_data: "menu_wireless" },
          { text: "🔒 প্রাইভেসি টুলস", callback_data: "menu_privacy" },
        ],
        // ROW 5
        [
          { text: "🧬 ম্যালওয়্যার এনালাইসিস", callback_data: "menu_malware" },
          { text: "🎭 সোশ্যাল ইঞ্জিনিয়ারিং", callback_data: "menu_social" },
        ],
        // ROW 6
        [
          { text: "🔐 ক্রিপ্টোগ্রাফি", callback_data: "menu_crypto" },
          { text: "📱 মোবাইল সিকিউরিটি", callback_data: "menu_mobile" },
        ],
        // ROW 7
        [
          { text: "🖥️ ফরেনসিক্স", callback_data: "menu_forensics" },
          { text: "☁️ ক্লাউড সিকিউরিটি", callback_data: "menu_cloud" },
        ],
        // ROW 8
        [
          { text: "📚 ওয়ার্ডলিস্ট", callback_data: "menu_wordlist" },
          { text: "🏆 CTF প্ল্যাটফর্ম", callback_data: "menu_ctf" },
        ],
        // ROW 9
        [
          { text: "🛡️ ফায়ারওয়াল বাইপাস", callback_data: "menu_bypass" },
          { text: "🔎 ডার্কওয়েব টুলস", callback_data: "menu_dark" },
        ],
        // ROW 10
        [
          { text: "📊 ট্র্যাফিক এনালাইসিস", callback_data: "menu_traffic" },
          { text: "🧰 মাল্টি-টুলস", callback_data: "menu_multi" },
        ],
        // ROW 11
        [
          { text: "ℹ️ বট সম্পর্কে", callback_data: "menu_about" },
          { text: "🆘 সাহায্য", callback_data: "menu_help" },
        ],
      ],
    },
  };

  const backKeyboard = {
    reply_markup: {
      inline_keyboard: [
        [{ text: "🔙 মেইন মেনুতে ফিরে যাও", callback_data: "back_main" }],
      ],
    },
  };

  // ─── TOOL DATABASE ────────────────────────────────────
  const toolData = {
    menu_network: {
      title: "🌐 নেটওয়ার্ক স্ক্যানিং টুলস",
      tools: [
        { name: "Nmap Online", url: "https://nmap.online", desc: "পোর্ট স্ক্যানার ও নেটওয়ার্ক ম্যাপার" },
        { name: "Shodan", url: "https://shodan.io", desc: "ইন্টারনেট ডিভাইস সার্চ ইঞ্জিন" },
        { name: "Censys", url: "https://censys.io", desc: "নেটওয়ার্ক স্ক্যান ও সার্টিফিকেট সার্চ" },
        { name: "Masscan", url: "https://github.com/robertdavidgraham/masscan", desc: "দ্রুততম পোর্ট স্ক্যানার" },
        { name: "Angry IP Scanner", url: "https://angryip.org", desc: "IP ও পোর্ট স্ক্যানার" },
        { name: "ZMap", url: "https://zmap.io", desc: "ইন্টারনেট-ওয়াইড নেটওয়ার্ক স্ক্যানার" },
      ],
    },
    menu_osint: {
      title: "🔍 OSINT টুলস",
      tools: [
        { name: "Sherlock", url: "https://github.com/sherlock-project/sherlock", desc: "সব প্ল্যাটফর্মে ইউজারনেম খোঁজার টুল" },
        { name: "Hunter.io", url: "https://hunter.io", desc: "ইমেইল ফাইন্ডার ও ভেরিফায়ার" },
        { name: "Maltego", url: "https://maltego.com", desc: "লিংক এনালাইসিস ও ডেটা মাইনিং" },
        { name: "OSINT Framework", url: "https://osintframework.com", desc: "সম্পূর্ণ OSINT টুল ট্রি" },
        { name: "SpiderFoot", url: "https://github.com/smicallef/spiderfoot", desc: "অটোমেটেড OSINT ফ্রেমওয়ার্ক" },
        { name: "IntelTechniques", url: "https://inteltechniques.com/tools/", desc: "OSINT মেগা টুলসেট" },
        { name: "Recon-ng", url: "https://github.com/lanmaster53/recon-ng", desc: "ওয়েব রিকন ফ্রেমওয়ার্ক" },
      ],
    },
    menu_web: {
      title: "🕷️ ওয়েব হ্যাকিং টুলস",
      tools: [
        { name: "Burp Suite", url: "https://portswigger.net/burp", desc: "ওয়েব অ্যাপ সিকিউরিটি টেস্টিং" },
        { name: "SQLMap", url: "https://sqlmap.org", desc: "অটোমেটিক SQL ইনজেকশন টুল" },
        { name: "OWASP ZAP", url: "https://zaproxy.org", desc: "ওপেন সোর্স ওয়েব স্ক্যানার" },
        { name: "Nikto", url: "https://github.com/sullo/nikto", desc: "ওয়েব সার্ভার ভালনারেবিলিটি স্ক্যানার" },
        { name: "HackTheBox", url: "https://hackthebox.com", desc: "ওয়েব হ্যাকিং ল্যাব ও চ্যালেঞ্জ" },
        { name: "DVWA", url: "https://github.com/digininja/DVWA", desc: "ভালনারেবল ওয়েব অ্যাপ প্র্যাকটিস" },
        { name: "XSStrike", url: "https://github.com/s0md3v/XSStrike", desc: "উন্নত XSS ডিটেকশন টুল" },
      ],
    },
    menu_password: {
      title: "🔑 পাসওয়ার্ড ক্র্যাকিং টুলস",
      tools: [
        { name: "CrackStation", url: "https://crackstation.net", desc: "অনলাইন হ্যাশ ক্র্যাকার" },
        { name: "HashKiller", url: "https://hashkiller.io", desc: "হ্যাশ লুকআপ ডেটাবেস" },
        { name: "HashCat", url: "https://hashcat.net", desc: "দ্রুততম পাসওয়ার্ড রিকভারি টুল" },
        { name: "John the Ripper", url: "https://www.openwall.com/john/", desc: "ক্লাসিক পাসওয়ার্ড ক্র্যাকার" },
        { name: "Hashes.com", url: "https://hashes.com/en/decrypt/hash", desc: "অনলাইন হ্যাশ ডিক্রিপ্টার" },
        { name: "Hydra", url: "https://github.com/vanhauser-thc/thc-hydra", desc: "নেটওয়ার্ক ব্রুটফোর্স টুল" },
      ],
    },
    menu_exploit: {
      title: "💣 এক্সপ্লয়েট ডেটাবেস",
      tools: [
        { name: "Exploit-DB", url: "https://exploit-db.com", desc: "পাবলিক এক্সপ্লয়েট আর্কাইভ" },
        { name: "Metasploit", url: "https://docs.metasploit.com", desc: "পেনটেস্ট ফ্রেমওয়ার্ক রেফারেন্স" },
        { name: "CVE Details", url: "https://cvedetails.com", desc: "CVE ভালনারেবিলিটি ডেটাবেস" },
        { name: "NVD NIST", url: "https://nvd.nist.gov", desc: "ন্যাশনাল ভালনারেবিলিটি ডেটাবেস" },
        { name: "Packet Storm", url: "https://packetstormsecurity.com", desc: "সিকিউরিটি টুলস ও এক্সপ্লয়েট" },
        { name: "0day.today", url: "https://0day.today", desc: "এক্সপ্লয়েট মার্কেটপ্লেস ও DB" },
      ],
    },
    menu_recon: {
      title: "🔭 রিকনেসেন্স টুলস",
      tools: [
        { name: "DNSDumpster", url: "https://dnsdumpster.com", desc: "DNS রিকন ও সাবডোমেইন ম্যাপ" },
        { name: "WHOIS Lookup", url: "https://who.is", desc: "ডোমেইন রেজিস্ট্রেশন তথ্য" },
        { name: "BuiltWith", url: "https://builtwith.com", desc: "ওয়েবসাইট টেক স্ট্যাক ডিটেক্ট" },
        { name: "Wayback Machine", url: "https://web.archive.org", desc: "ওয়েবসাইটের ঐতিহাসিক স্ন্যাপশট" },
        { name: "theHarvester", url: "https://github.com/laramies/theHarvester", desc: "ইমেইল ও সাবডোমেইন হার্ভেস্টার" },
        { name: "Subfinder", url: "https://github.com/projectdiscovery/subfinder", desc: "সাবডোমেইন ডিসকভারি টুল" },
        { name: "Amass", url: "https://github.com/owasp-amass/amass", desc: "নেটওয়ার্ক ম্যাপিং ও OSINT" },
      ],
    },
    menu_wireless: {
      title: "📡 ওয়্যারলেস হ্যাকিং টুলস",
      tools: [
        { name: "Aircrack-ng", url: "https://www.aircrack-ng.org", desc: "WiFi নেটওয়ার্ক সিকিউরিটি অডিট" },
        { name: "Kismet", url: "https://kismetwireless.net", desc: "ওয়্যারলেস নেটওয়ার্ক ডিটেক্টর" },
        { name: "Wifite2", url: "https://github.com/derv82/wifite2", desc: "অটোমেটেড WiFi অডিট টুল" },
        { name: "Bettercap", url: "https://www.bettercap.org", desc: "নেটওয়ার্ক এটাক ও মনিটরিং" },
        { name: "Wireshark", url: "https://wireshark.org", desc: "নেটওয়ার্ক প্যাকেট এনালাইজার" },
      ],
    },
    menu_privacy: {
      title: "🔒 প্রাইভেসি ও অ্যানোনিমিটি টুলস",
      tools: [
        { name: "Tor Project", url: "https://torproject.org", desc: "অ্যানোনিমাস ব্রাউজিং নেটওয়ার্ক" },
        { name: "ProtonVPN", url: "https://protonvpn.com", desc: "নো-লগ VPN সার্ভিস" },
        { name: "Tails OS", url: "https://tails.boum.org", desc: "প্রাইভেসি-ফোকাসড অপারেটিং সিস্টেম" },
        { name: "ProtonMail", url: "https://proton.me", desc: "এন্ড-টু-এন্ড এনক্রিপ্টেড ইমেইল" },
        { name: "Signal", url: "https://signal.org", desc: "সিকিউর মেসেজিং অ্যাপ" },
        { name: "Whonix", url: "https://www.whonix.org", desc: "প্রাইভেসি OS Tor দিয়ে" },
      ],
    },
    menu_malware: {
      title: "🧬 ম্যালওয়্যার এনালাইসিস টুলস",
      tools: [
        { name: "VirusTotal", url: "https://virustotal.com", desc: "ফাইল ও URL ম্যালওয়্যার স্ক্যান" },
        { name: "Any.run", url: "https://any.run", desc: "ইন্টারেক্টিভ ম্যালওয়্যার স্যান্ডবক্স" },
        { name: "Hybrid Analysis", url: "https://hybrid-analysis.com", desc: "ফ্রি ম্যালওয়্যার এনালাইসিস" },
        { name: "Ghidra", url: "https://ghidra-sre.org", desc: "NSA রিভার্স ইঞ্জিনিয়ারিং টুল" },
        { name: "IDA Free", url: "https://hex-rays.com/ida-free/", desc: "বাইনারি ডিসঅ্যাসেম্বলার" },
        { name: "Cuckoo Sandbox", url: "https://cuckoosandbox.org", desc: "অটোমেটেড ম্যালওয়্যার এনালাইসিস" },
      ],
    },
    menu_social: {
      title: "🎭 সোশ্যাল ইঞ্জিনিয়ারিং টুলস",
      tools: [
        { name: "SET Toolkit", url: "https://github.com/trustedsec/social-engineer-toolkit", desc: "সোশ্যাল ইঞ্জিনিয়ারিং ফ্রেমওয়ার্ক" },
        { name: "GoPhish", url: "https://getgophish.com", desc: "ফিশিং সিমুলেশন ফ্রেমওয়ার্ক" },
        { name: "PhishTank", url: "https://phishtank.org", desc: "ফিশিং URL ডেটাবেস ও চেকার" },
        { name: "HaveIBeenPwned", url: "https://haveibeenpwned.com", desc: "ডেটা ব্রিচ চেকার" },
        { name: "Evilginx", url: "https://github.com/kgretzky/evilginx2", desc: "MITM ফিশিং ফ্রেমওয়ার্ক" },
      ],
    },
    menu_crypto: {
      title: "🔐 ক্রিপ্টোগ্রাফি টুলস",
      tools: [
        { name: "CyberChef", url: "https://gchq.github.io/CyberChef/", desc: "এনকোড/ডিকোড/এনক্রিপ্ট/ডিক্রিপ্ট" },
        { name: "dCode", url: "https://dcode.fr/en", desc: "সাইফার ও কোড সলভার" },
        { name: "RsaCtfTool", url: "https://github.com/RsaCtfTool/RsaCtfTool", desc: "RSA এটাক টুল" },
        { name: "Cryptii", url: "https://cryptii.com", desc: "অনলাইন ক্রিপ্টো কনভার্টার" },
        { name: "FactorDB", url: "https://factordb.com", desc: "ইন্টিজার ফ্যাক্টরাইজেশন DB" },
      ],
    },
    menu_mobile: {
      title: "📱 মোবাইল সিকিউরিটি টুলস",
      tools: [
        { name: "MobSF", url: "https://github.com/MobSF/Mobile-Security-Framework-MobSF", desc: "মোবাইল অ্যাপ সিকিউরিটি ফ্রেমওয়ার্ক" },
        { name: "APKTool", url: "https://ibotpeaches.github.io/Apktool/", desc: "Android APK রিভার্স ইঞ্জিনিয়ারিং" },
        { name: "Frida", url: "https://frida.re", desc: "ডাইনামিক ইন্সট্রুমেন্টেশন টুলকিট" },
        { name: "Objection", url: "https://github.com/sensepost/objection", desc: "মোবাইল এক্সপ্লোরেশন টুলকিট" },
        { name: "JADX", url: "https://github.com/skylot/jadx", desc: "Android DEX ডিকম্পাইলার" },
      ],
    },
    menu_forensics: {
      title: "🖥️ ডিজিটাল ফরেনসিক্স টুলস",
      tools: [
        { name: "Autopsy", url: "https://www.autopsy.com", desc: "ডিজিটাল ফরেনসিক্স প্ল্যাটফর্ম" },
        { name: "Volatility", url: "https://volatilityfoundation.org", desc: "মেমরি ফরেনসিক্স ফ্রেমওয়ার্ক" },
        { name: "Foremost", url: "https://github.com/korczis/foremost", desc: "ফাইল রিকভারি টুল" },
        { name: "ExifTool", url: "https://exiftool.org", desc: "মেটাডেটা এক্সট্র্যাক্টর" },
        { name: "Sleuth Kit", url: "https://sleuthkit.org", desc: "ডিস্ক ইমেজ এনালাইসিস টুল" },
      ],
    },
    menu_cloud: {
      title: "☁️ ক্লাউড সিকিউরিটি টুলস",
      tools: [
        { name: "ScoutSuite", url: "https://github.com/nccgroup/ScoutSuite", desc: "মাল্টি-ক্লাউড সিকিউরিটি অডিট" },
        { name: "Prowler", url: "https://github.com/prowler-cloud/prowler", desc: "AWS সিকিউরিটি টুল" },
        { name: "CloudMapper", url: "https://github.com/duo-labs/cloudmapper", desc: "AWS নেটওয়ার্ক ভিজুয়ালাইজার" },
        { name: "Pacu", url: "https://github.com/RhinoSecurityLabs/pacu", desc: "AWS এক্সপ্লয়েটেশন ফ্রেমওয়ার্ক" },
        { name: "GrayhatWarfare", url: "https://buckets.grayhatwarfare.com", desc: "পাবলিক S3 বাকেট সার্চ" },
      ],
    },
    menu_wordlist: {
      title: "📚 ওয়ার্ডলিস্ট কালেকশন",
      tools: [
        { name: "SecLists", url: "https://github.com/danielmiessler/SecLists", desc: "সিকিউরিটি টেস্টিং ওয়ার্ডলিস্ট" },
        { name: "RockYou", url: "https://github.com/brannondorsey/naive-hashcat/releases/download/data/rockyou.txt", desc: "বিখ্যাত পাসওয়ার্ড লিস্ট" },
        { name: "WordlistCreator", url: "https://github.com/Z4nzu/hackingtool", desc: "কাস্টম ওয়ার্ডলিস্ট জেনারেটর" },
        { name: "CeWL", url: "https://github.com/digininja/CeWL", desc: "কাস্টম ওয়ার্ডলিস্ট ক্রলার" },
        { name: "Crunch", url: "https://sourceforge.net/projects/crunch-wordlist/", desc: "ওয়ার্ডলিস্ট জেনারেটর" },
      ],
    },
    menu_ctf: {
      title: "🏆 CTF প্ল্যাটফর্ম",
      tools: [
        { name: "HackTheBox", url: "https://hackthebox.com", desc: "উন্নত পেনটেস্ট ল্যাব" },
        { name: "TryHackMe", url: "https://tryhackme.com", desc: "গাইডেড হ্যাকিং রুম" },
        { name: "CTFtime", url: "https://ctftime.org", desc: "CTF ইভেন্ট ট্র্যাকার" },
        { name: "PicoCTF", url: "https://picoctf.org", desc: "বিগিনার CTF চ্যালেঞ্জ" },
        { name: "OverTheWire", url: "https://overthewire.org/wargames/", desc: "Linux ওয়ার্গেমস" },
        { name: "Root Me", url: "https://root-me.org", desc: "হ্যাকিং চ্যালেঞ্জ প্ল্যাটফর্ম" },
      ],
    },
    menu_bypass: {
      title: "🛡️ ফায়ারওয়াল ও অ্যান্টিভাইরাস বাইপাস",
      tools: [
        { name: "Veil Framework", url: "https://github.com/Veil-Framework/Veil", desc: "AV বাইপাস পেলোড জেনারেটর" },
        { name: "Shellter", url: "https://www.shellterproject.com", desc: "PE ইনজেকশন ও AV বাইপাস" },
        { name: "Invoke-Obfuscation", url: "https://github.com/danielbohannon/Invoke-Obfuscation", desc: "PowerShell অবফাসকেটর" },
        { name: "Chimera", url: "https://github.com/tokyoneon/Chimera", desc: "PowerShell AV বাইপাস" },
        { name: "AMSI Bypass", url: "https://github.com/S3cur3Th1sSh1t/Amsi-Bypass-Powershell", desc: "AMSI বাইপাস কালেকশন" },
      ],
    },
    menu_dark: {
      title: "🔎 ডার্কওয়েব ও অ্যানোনিমিটি টুলস",
      tools: [
        { name: "Tor Browser", url: "https://torproject.org", desc: "ডার্কওয়েব অ্যাক্সেস ব্রাউজার" },
        { name: "OnionShare", url: "https://onionshare.org", desc: "অ্যানোনিমাস ফাইল শেয়ারিং" },
        { name: "I2P", url: "https://geti2p.net", desc: "অ্যানোনিমাস নেটওয়ার্ক লেয়ার" },
        { name: "Freenet", url: "https://freenetproject.org", desc: "সেন্সর-রেসিস্ট্যান্ট নেটওয়ার্ক" },
        { name: "Ahmia", url: "https://ahmia.fi", desc: ".onion সাইট সার্চ ইঞ্জিন" },
      ],
    },
    menu_traffic: {
      title: "📊 ট্র্যাফিক এনালাইসিস টুলস",
      tools: [
        { name: "Wireshark", url: "https://wireshark.org", desc: "নেটওয়ার্ক প্যাকেট এনালাইজার" },
        { name: "tcpdump", url: "https://www.tcpdump.org", desc: "কমান্ড-লাইন প্যাকেট এনালাইজার" },
        { name: "NetworkMiner", url: "https://www.netresec.com/?page=NetworkMiner", desc: "PCAP ফাইল এনালাইজার" },
        { name: "Zeek", url: "https://zeek.org", desc: "নেটওয়ার্ক এনালাইসিস ফ্রেমওয়ার্ক" },
        { name: "Suricata", url: "https://suricata.io", desc: "নেটওয়ার্ক থ্রেট ডিটেকশন" },
      ],
    },
    menu_multi: {
      title: "🧰 মাল্টি-টুলস কালেকশন",
      tools: [
        { name: "Kali Linux", url: "https://kali.org", desc: "পেনটেস্টিং OS -- সব টুল একসাথে" },
        { name: "ParrotOS", url: "https://parrotsec.org", desc: "সিকিউরিটি ও প্রাইভেসি OS" },
        { name: "HackingTool", url: "https://github.com/Z4nzu/hackingtool", desc: "সব-ইন-ওয়ান হ্যাকিং টুল মেনু" },
        { name: "BlackArch", url: "https://blackarch.org", desc: "২৮০০+ সিকিউরিটি টুলস" },
        { name: "Pentest-Tools", url: "https://pentest-tools.com", desc: "অনলাইন পেনটেস্ট টুলকিট" },
        { name: "GTFOBins", url: "https://gtfobins.github.io", desc: "Linux প্রিভিলেজ এস্কালেশন" },
      ],
    },
  };

  // ─── WELCOME MESSAGE ──────────────────────────────────
  const joinMsg = `
╔══════════════════════════════════╗
║  🔱 *MAFIA CYBER WORLD BOT* 🔱   ║
╚══════════════════════════════════╝

⚡ *স্বাগতম সাইবার জগতে!*

এই বটে প্রবেশ করতে আপনাকে প্রথমে
আমাদের চ্যানেল ও পেজ ফলো করতে হবে।

📌 *নিচের তিনটি কাজ করো:*

1️⃣ Mafia Cyber World চ্যানেলে যোগ দাও
2️⃣ FXA DARK Backup চ্যানেলে যোগ দাও
3️⃣ Owner এর Facebook পেজ Follow করো

✅ সব শেষে *Verify* বাটনে চাপো।

👇
`;

  const mainMsg = `
╔══════════════════════════════════╗
║  🔱 *MAFIA CYBER WORLD BOT* 🔱   ║
╚══════════════════════════════════╝

💀 *সাইবার এক্সপার্টের হাতিয়ার*

২০+ ক্যাটাগরিতে ৮০+ টুলস!
নিচের মেনু থেকে ক্যাটাগরি বেছে নাও 👇
`;

  // ─── BUILD TOOL MESSAGE ───────────────────────────────
  function buildTools(key) {
    const data = toolData[key];
    if (!data) return "টুলস পাওয়া যায়নি।";
    let msg = `╔══════════════════════════╗\n║ ${data.title} ║\n╚══════════════════════════╝\n\n`;
    data.tools.forEach((t, i) => {
      msg += `*${i + 1}. ${t.name}*\n`;
      msg += `📝 ${t.desc}\n`;
      msg += `🔗 [ক্লিক করো](${t.url})\n\n`;
    });
    return msg;
  }

  // ─── /start ───────────────────────────────────────────
  bot.onText(/\/start/, (msg) => {
    const chatId = msg.chat.id;
    bot.sendMessage(chatId, joinMsg, {
      parse_mode: "Markdown",
      ...joinKeyboard,
    });
  });

  // ─── /menu ────────────────────────────────────────────
  bot.onText(/\/menu/, async (msg) => {
    const chatId = msg.chat.id;
    const joined = await checkMembership(msg.from.id);
    if (!joined) {
      bot.sendMessage(chatId, joinMsg, { parse_mode: "Markdown", ...joinKeyboard });
      return;
    }
    bot.sendMessage(chatId, mainMsg, { parse_mode: "Markdown", ...mainMenuKeyboard });
  });

  // ─── CALLBACKS ────────────────────────────────────────
  bot.on("callback_query", async (query) => {
    const chatId = query.message.chat.id;
    const msgId = query.message.message_id;
    const data = query.data;
    const userId = query.from.id;

    await bot.answerCallbackQuery(query.id).catch(() => {});

    // VERIFY
    if (data === "verify") {
      const joined = await checkMembership(userId);
      if (joined) {
        bot.editMessageText(mainMsg, {
          chat_id: chatId,
          message_id: msgId,
          parse_mode: "Markdown",
          ...mainMenuKeyboard,
        }).catch(() => {});
      } else {
        bot.answerCallbackQuery(query.id, {
          text: "⚠️ আপনি এখনো সব চ্যানেলে যোগ দেননি! আগে যোগ দিন তারপর Verify চাপুন।",
          show_alert: true,
        }).catch(() => {});
      }
      return;
    }

    // BACK TO MAIN
    if (data === "back_main") {
      const joined = await checkMembership(userId);
      if (!joined) {
        bot.editMessageText(joinMsg, {
          chat_id: chatId,
          message_id: msgId,
          parse_mode: "Markdown",
          ...joinKeyboard,
        }).catch(() => {});
        return;
      }
      bot.editMessageText(mainMsg, {
        chat_id: chatId,
        message_id: msgId,
        parse_mode: "Markdown",
        ...mainMenuKeyboard,
      }).catch(() => {});
      return;
    }

    // ABOUT
    if (data === "menu_about") {
      const aboutMsg = `
ℹ️ *Mafia Cyber World Bot সম্পর্কে*

🤖 বট নাম: Mafia Cyber World Bot
⚡ ভার্সন: 3.0
👨‍💻 ক্যাটাগরি: ২০+
🔧 মোট টুলস: ৮০+

🔱 *উদ্দেশ্য:*
সাইবার সিকিউরিটি শিক্ষার্থীদের জন্য
সেরা টুলস একত্রিত করা।

📢 চ্যানেল: @mafia_cyber_world
      `;
      bot.editMessageText(aboutMsg, {
        chat_id: chatId,
        message_id: msgId,
        parse_mode: "Markdown",
        ...backKeyboard,
      }).catch(() => {});
      return;
    }

    // HELP
    if (data === "menu_help") {
      const helpMsg = `
🆘 *সাহায্য*

/start - বট শুরু করো
/menu - মেইন মেনু দেখো
/help - সাহায্য

📌 যেকোনো মেনুতে ক্লিক করলে
সেই ক্যাটাগরির সব টুলস পাবে।

🔗 টুলের নামে ক্লিক করলে
সরাসরি টুলে চলে যাবে।
      `;
      bot.editMessageText(helpMsg, {
        chat_id: chatId,
        message_id: msgId,
        parse_mode: "Markdown",
        ...backKeyboard,
      }).catch(() => {});
      return;
    }

    // TOOL MENUS
    if (toolData[data]) {
      const toolMsg = buildTools(data);
      bot.editMessageText(toolMsg, {
        chat_id: chatId,
        message_id: msgId,
        parse_mode: "Markdown",
        disable_web_page_preview: true,
        ...backKeyboard,
      }).catch(() => {});
      return;
    }
  });

  // ─── UNKNOWN ──────────────────────────────────────────
  bot.on("message", (msg) => {
    if (msg.text && !msg.text.startsWith("/")) {
      bot.sendMessage(
        msg.chat.id,
        "🔱 /start লেখো এবং সাইবার জগতে প্রবেশ করো!",
        { parse_mode: "Markdown" }
      );
    }
  });

  bot.on("polling_error", (err) => console.error("Polling:", err.message));
  bot.on("webhook_error", (err) => console.error("Webhook:", err.message));

  console.log("🔱 Mafia Cyber World Bot চালু!");
});

process.on("uncaughtException", (err) => console.error("Exception:", err.message));
process.on("unhandledRejection", (r) => console.error("Rejection:", r));
