// src/components/HubShell.tsx
// Enlarged CRT system hub & valid endpoint views served natively via Next.js App Router pages.
// Uses native <a href> navigations so broken sector links trigger real HTTP 404 responses.

import styles from "./HubShell.module.css";

export type HubView = "home" | "archive" | "status" | "about";

const BAR_TITLES: Record<HubView, string> = {
  home: "DRIVE A:\\ RECOVERY TERMINAL // SYSTEM HUB",
  archive: "DRIVE A:\\ ARCHIVE // DIRECTORY",
  status: "DRIVE A:\\ STATUS // TELEMETRY",
  about: "DRIVE A:\\ ABOUT // FILE 04-C",
};

export default function HubShell({ view }: { view: HubView }) {
  return (
    <div className={styles.stage}>
      <main className={styles.screen}>
        <a
          className={styles.cornerLink}
          href="/sector-13"
          title="Hidden sector link"
          aria-label="Secret link: sector 13"
        />

        <header className={styles.bar}>
          <span className={styles.led} aria-hidden="true">
            [●]
          </span>
          <span className={styles.barTitle}>{BAR_TITLES[view]}</span>
          <span className={styles.barStatus}>
            {view === "home" ? "DISK MOUNTED · READY" : "200 OK"}
          </span>
          <a className={styles.barBtn} href="/">
            [ HOME / ESCAPE ]
          </a>
        </header>

        {view === "home" && (
          <>
            <section className={styles.heroHeader}>
              <pre className={styles.banner} aria-hidden="true">{` ___ _  _ ___ ___ ___ _____   ___  ___ ___ _  __  _  _  ___  _  _
|_ _| \\| / __| __| _ \\_   _| |   \\|_ _/ __| |/ / | || |/ _ \\| || |
 | || .\` \\__ \\ _||   / | |   | |) || |\\__ \\ ' <  | __ | (_) |__  _|
|___|_|\\_|___/___|_|_\\ |_|   |___/|___/___/_|\\_\\ |_||_|\\___/   |_|`}</pre>
              <h1 className={styles.heroTitle}>Insert Disk 404</h1>
              <p className={styles.heroLine}>
                FILE 04-C: OLD COMPUTER TERMINAL HUB &nbsp;
                <a
                  href="/v2.0-beta"
                  aria-label="Version link"
                  className={styles.secretDimLink}
                >
                  v2.0
                </a>
              </p>
              <p className={styles.heroLine}>
                SYSTEM STATUS: NOMINAL{" "}
                <a href="/void" aria-label="Secret link: void">
                  <span className={styles.cursor}>█</span>
                </a>
              </p>
            </section>

            <div className={styles.hubGrid}>
              <section
                className={`${styles.win} ${styles.winOk}`}
                aria-label="Valid System Routes"
              >
                <div className={styles.winHeader}>
                  <span>VALID SYSTEM ROUTES // MAIN_MENU.EXE</span>
                  <span aria-hidden="true">[200 OK]</span>
                </div>
                <div className={styles.winBody}>
                  <p className={styles.sectionNote}>
                    Verified live system endpoints returning genuine HTTP 200 OK.
                  </p>
                  <div className={styles.cardStack}>
                    <a className={`${styles.routeCard} ${styles.cardOk}`} href="/">
                      <span className={styles.routeCardMain}>
                        <span className={styles.routeArrow} aria-hidden="true">
                          &gt;&gt;
                        </span>
                        <span className={styles.routeName}>[DIR] HOME</span>
                        <span className={styles.routePath}>/</span>
                      </span>
                      <span className={styles.routeBadge}>200 OK</span>
                    </a>

                    <a className={`${styles.routeCard} ${styles.cardOk}`} href="/archive">
                      <span className={styles.routeCardMain}>
                        <span className={styles.routeArrow} aria-hidden="true">
                          &gt;&gt;
                        </span>
                        <span className={styles.routeName}>[DIR] ARCHIVE</span>
                        <span className={styles.routePath}>/archive</span>
                      </span>
                      <span className={styles.routeBadge}>200 OK</span>
                    </a>

                    <a className={`${styles.routeCard} ${styles.cardOk}`} href="/status">
                      <span className={styles.routeCardMain}>
                        <span className={styles.routeArrow} aria-hidden="true">
                          &gt;&gt;
                        </span>
                        <span className={styles.routeName}>[DIR] STATUS</span>
                        <span className={styles.routePath}>/status</span>
                      </span>
                      <span className={styles.routeBadge}>200 OK</span>
                    </a>

                    <a className={`${styles.routeCard} ${styles.cardOk}`} href="/about">
                      <span className={styles.routeCardMain}>
                        <span className={styles.routeArrow} aria-hidden="true">
                          &gt;&gt;
                        </span>
                        <span className={styles.routeName}>[DIR] ABOUT</span>
                        <span className={styles.routePath}>/about</span>
                      </span>
                      <span className={styles.routeBadge}>200 OK</span>
                    </a>
                  </div>
                </div>
              </section>

              <section className={styles.win} aria-label="Corrupted Test 404 Sectors">
                <div className={styles.winHeader}>
                  <span>CORRUPTED SECTORS // TEST THE 404</span>
                  <span aria-hidden="true">[HTTP 404]</span>
                </div>
                <div className={styles.winBody}>
                  <p className={styles.sectionNote}>
                    Select any broken or missing sector below to launch the real HTTP 404 terminal.
                  </p>
                  <div className={styles.cardStack}>
                    <a
                      className={`${styles.routeCard} ${styles.cardErr}`}
                      href="/missing-sector"
                    >
                      <span className={styles.routeCardMain}>
                        <span className={styles.routeArrow} aria-hidden="true">
                          &gt;&gt;
                        </span>
                        <span className={styles.routeName}>/missing-sector</span>
                        <span className={styles.routePath}>single-segment</span>
                      </span>
                      <span className={styles.routeBadge}>404 ERR</span>
                    </a>

                    <a
                      className={`${styles.routeCard} ${styles.cardErr}`}
                      href="/deep/lost/directory"
                    >
                      <span className={styles.routeCardMain}>
                        <span className={styles.routeArrow} aria-hidden="true">
                          &gt;&gt;
                        </span>
                        <span className={styles.routeName}>/deep/lost/directory</span>
                        <span className={styles.routePath}>nested route</span>
                      </span>
                      <span className={styles.routeBadge}>404 ERR</span>
                    </a>

                    <a className={`${styles.routeCard} ${styles.cardErr}`} href="/archve">
                      <span className={styles.routeCardMain}>
                        <span className={styles.routeArrow} aria-hidden="true">
                          &gt;&gt;
                        </span>
                        <span className={styles.routeName}>/archve</span>
                        <span className={styles.routePath}>typo / fuzzy target</span>
                      </span>
                      <span className={styles.routeBadge}>404 ERR</span>
                    </a>
                  </div>
                </div>
              </section>
            </div>
          </>
        )}

        {view === "archive" && (
          <>
            <section className={`${styles.win} ${styles.winOk}`} aria-label="Archive Directory Listing">
              <div className={styles.winHeader}>
                <span>ARCHIVE.DIR</span>
                <span aria-hidden="true">[_][X]</span>
              </div>
              <div className={styles.winBody}>
                <p className={styles.sectionNote}>
                  Old recovered files from the lost disk. Corrupted links below trigger the Sector 404 diagnostic engine.
                </p>
                <div className={styles.cardStack}>
                  <a
                    className={`${styles.routeCard} ${styles.cardErr}`}
                    href="/archive/recovery_log.txt"
                  >
                    <span className={styles.routeCardMain}>
                      <span className={styles.routeArrow} aria-hidden="true">
                        &gt;&gt;
                      </span>
                      <span className={styles.routeName}>RECOVERY_LOG.TXT</span>
                      <span className={styles.routePath}>1,024 bytes · 11-30-84</span>
                    </span>
                    <span className={styles.routeBadge}>MISSING 404</span>
                  </a>

                  <div className={styles.routeCard} style={{ opacity: 0.78 }}>
                    <span className={styles.routeCardMain}>
                      <span className={styles.routeArrow} aria-hidden="true">
                        --
                      </span>
                      <span className={styles.routeName}>GUEST.DAT</span>
                      <span className={styles.routePath}>2,048 bytes · 11-29-84</span>
                    </span>
                    <span className={styles.routeBadge}>LOCKED</span>
                  </div>

                  <div className={styles.routeCard} style={{ opacity: 0.78 }}>
                    <span className={styles.routeCardMain}>
                      <span className={styles.routeArrow} aria-hidden="true">
                        --
                      </span>
                      <span className={styles.routeName}>BOOT.BAK</span>
                      <span className={styles.routePath}>512 bytes · 11-02-84</span>
                    </span>
                    <span className={styles.routeBadge}>LOCKED</span>
                  </div>

                  <a
                    className={`${styles.routeCard} ${styles.cardErr}`}
                    href="/archive/deleted/tmp/DELETED.TMP"
                  >
                    <span className={styles.routeCardMain}>
                      <span className={styles.routeArrow} aria-hidden="true">
                        &gt;&gt;
                      </span>
                      <span className={styles.routeName}>DELETED.TMP</span>
                      <span className={styles.routePath}>0 bytes · 00-00-00</span>
                    </span>
                    <span className={styles.routeBadge}>MISSING 404</span>
                  </a>
                </div>
              </div>
            </section>
            <a className={styles.backBtn} href="/">
              [ &lt; BACK TO HOME ]
            </a>
          </>
        )}

        {view === "status" && (
          <>
            <section className={`${styles.win} ${styles.winOk}`} aria-label="System Status Report">
              <div className={styles.winHeader}>
                <span>STATUS.SYS</span>
                <span aria-hidden="true">[_][X]</span>
              </div>
              <div className={styles.winBody}>
                <p className={styles.sectionNote}>
                  All valid subsystems nominal. Unmapped sector probes route to Sector 404 recovery.
                </p>
                <pre className={styles.telemetryPre}>{`DISK         [██████░░░░]  60%
SECTORS OK   [██████████] 100%
MEMORY       [████████░░]  80%
PROTOCOL     HTTP/1.1 + SW OFFLINE CACHE`}</pre>
                <div className={styles.cardStack}>
                  <a
                    className={`${styles.routeCard} ${styles.cardErr}`}
                    href="/status/errors/404"
                  >
                    <span className={styles.routeCardMain}>
                      <span className={styles.routeArrow} aria-hidden="true">
                        &gt;&gt;
                      </span>
                      <span className={styles.routeName}>ERRORS LOG</span>
                      <span className={styles.routePath}>/status/errors/404</span>
                    </span>
                    <span className={styles.routeBadge}>404 ERR</span>
                  </a>
                </div>
              </div>
            </section>
            <a className={styles.backBtn} href="/">
              [ &lt; BACK TO HOME ]
            </a>
          </>
        )}

        {view === "about" && (
          <>
            <section className={`${styles.win} ${styles.winOk}`} aria-label="About Insert Disk 404">
              <div className={styles.winHeader}>
                <span>ABOUT.TXT</span>
                <span aria-hidden="true">[_][X]</span>
              </div>
              <div className={styles.winBody}>
                <p className={styles.sectionNote}>
                  Insert Disk 404 is a late-1980s CRT diagnostic terminal that turns any broken link into an atmospheric vector parkour recovery challenge and survivor guestbook.
                </p>
                <div className={styles.cardStack}>
                  <a
                    className={`${styles.routeCard} ${styles.cardErr}`}
                    href="/about/nothing-to-see-here"
                  >
                    <span className={styles.routeCardMain}>
                      <span className={styles.routeArrow} aria-hidden="true">
                        &gt;&gt;
                      </span>
                      <span className={styles.routeName}>nothing to see here</span>
                      <span className={styles.routePath}>/about/nothing-to-see-here</span>
                    </span>
                    <span className={styles.routeBadge}>404 ERR</span>
                  </a>
                </div>
              </div>
            </section>
            <a className={styles.backBtn} href="/">
              [ &lt; BACK TO HOME ]
            </a>
          </>
        )}

        <footer className={styles.hubFooter}>
          {view === "home" && (
            <div className={styles.hubFooterBar}>
              <span>
                A:\&gt; READY FOR TRANSMISSION <span className={styles.cursor}>█</span>
              </span>
              <a
                href="/system/restricted/admin"
                aria-label="Secret link: admin"
                className={styles.secretDimLink}
              >
                (C) 1984 DISK404 SYSTEMS
              </a>
            </div>
          )}
          <p className={styles.signatureTag}>made by - CyberPookies</p>
        </footer>
      </main>
    </div>
  );
}
