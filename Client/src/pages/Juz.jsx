import { useState, useEffect, useMemo } from "react";
import { useParams, Link } from "react-router-dom";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import juzzRules from "../data/juzzRules.json";

function Juz() {
    const { juzNumber } = useParams();
    const currentJuz = parseInt(juzNumber, 10);
    const isValidJuz = !isNaN(currentJuz) && currentJuz >= 1 && currentJuz <= 30;

    // Retrieve rules for current Juz from juzzRules.json
    const rulesForJuz = useMemo(
        () => (isValidJuz ? juzzRules[String(currentJuz)] || [] : []),
        [isValidJuz, currentJuz]
    );

    // A rule can reference one ayah with `verseKey` or several with
    // `verseKeys`. Accept an array in `verseKey` as well for compatibility.
    const getRuleVerseKeys = (rule) => {
        const value = rule.verseKeys ?? rule.verseKey;
        if (Array.isArray(value)) return value.filter(Boolean);
        return typeof value === "string" && value ? [value] : [];
    };

    // State to hold fetched verses keyed by verseKey (e.g. "2:1")
    const [verses, setVerses] = useState({});

    // Adjacent Juz numbers for navigation
    const prevJuz = currentJuz > 1 ? currentJuz - 1 : 30;
    const nextJuz = currentJuz < 30 ? currentJuz + 1 : 1;

    // Fetch ayah content for each rule
    useEffect(() => {
        const keys = isValidJuz
            ? [...new Set(rulesForJuz.flatMap(getRuleVerseKeys))]
            : [];

        if (keys.length === 0) {
            return;
        }

        let isMounted = true;

        const fetchVerseData = async () => {
            const loaded = {};

            await Promise.all(
                keys.map(async (key) => {
                    try {
                        // First attempt via Vite proxy (/api)
                        let res = await fetch(`/api/verse/${key}`);
                        if (!res.ok) {
                            // Fallback directly to port 5000 if proxy isn't active
                            res = await fetch(`http://localhost:5000/api/verse/${key}`);
                        }

                        if (!res.ok) {
                            throw new Error(`HTTP error ${res.status}`);
                        }

                        const data = await res.json();
                        if (data.success && data.data) {
                            loaded[key] = {
                                text: data.data.verse_content,
                                id: data.data.verse_id,
                                error: null
                            };
                        } else {
                            throw new Error("Invalid API format");
                        }
                    } catch (err) {
                        loaded[key] = {
                            text: null,
                            id: null,
                            error: err.message
                        };
                    }
                })
            );

            if (isMounted) {
                setVerses(loaded);
            }
        };

        fetchVerseData();

        return () => {
            isMounted = false;
        };
    }, [currentJuz, isValidJuz, rulesForJuz]);

    // Helper to render Ayah with highlighted affectedWord if present
    const renderAyahWithHighlight = (verseText, affectedWord, verseId) => {
        if (!verseText) return null;

        if (affectedWord && verseText.includes(affectedWord)) {
            const index = verseText.indexOf(affectedWord);
            const before = verseText.slice(0, index);
            const after = verseText.slice(index + affectedWord.length);

            return (
                <p className="ayah-arabic-text" dir="rtl">
                    {before}
                    <mark className="affected-word-mark" title="Focus of recitation">
                        {affectedWord}
                    </mark>
                    {after}
                    <span className="verse-end-symbol"> ﴿{verseId}﴾</span>
                </p>
            );
        }

        return (
            <p className="ayah-arabic-text" dir="rtl">
                {verseText}
                <span className="verse-end-symbol"> ﴿{verseId}﴾</span>
            </p>
        );
    };

    if (!isValidJuz) {
        return (
            <>
                <Navbar />
                <main className="juz-page">
                    <div className="juz-container">
                        <div className="empty-rules-card">
                            <h2>Invalid Juz Number</h2>
                            <p>Please select a valid Juz between 1 and 30.</p>
                            <Link to="/quran" className="primary-button">
                                Return to Juz Orbit
                            </Link>
                        </div>
                    </div>
                </main>
                <Footer />
            </>
        );
    }

    return (
        <>
            <Navbar />

            <main className="juz-page">
                <div className="juz-container">

                    {/* Top Breadcrumb & Adjacent Juz Navigation */}
                    <nav className="juz-top-nav">
                        <Link to="/quran" className="juz-back-link">
                            ← Back to Quran Orbit
                        </Link>

                        <div className="juz-pagination">
                            <Link to={`/juz/${prevJuz}`} className="juz-nav-btn">
                                ← Juz {prevJuz}
                            </Link>
                            <span className="juz-current-pill">
                                Juz {currentJuz}
                            </span>
                            <Link to={`/juz/${nextJuz}`} className="juz-nav-btn">
                                Juz {nextJuz} →
                            </Link>
                        </div>
                    </nav>

                    {/* Juz Header */}
                    <header className="juz-hero-header">
                        <span className="juz-eyebrow">HAFS ‘AN ‘ASIM • CRITICAL POINTS</span>
                        <h1>Juz {currentJuz}</h1>
                        <p className="juz-subtitle">
                            Explore specific ayahs requiring careful recitation according to the rules of <i>Hafs ‘an ‘Asim</i>.
                        </p>
                    </header>

                    {/* Rules List or Empty State */}
                    {rulesForJuz.length === 0 ? (
                        <div className="empty-rules-card">
                            <div className="empty-rules-icon">◇</div>
                            <h3>No Critical Exceptions Recorded</h3>
                            <p>
                                There are currently no special recitation exceptions or *Farsh* points documented for Juz {currentJuz} in this collection.
                            </p>
                            <div className="empty-rules-links">
                                <span>Try viewing: </span>
                                {Object.keys(juzzRules).map((juzKey) => (
                                    <Link key={juzKey} to={`/juz/${juzKey}`} className="juz-chip-link">
                                        Juz {juzKey}
                                    </Link>
                                ))}
                            </div>
                        </div>
                    ) : (
                        <div className="rules-list">
                            {rulesForJuz.map((rule, idx) => {
                                const verseKeys = getRuleVerseKeys(rule);
                                const verseLabel = verseKeys.join(", ");
                                const verseDataList = verseKeys.map((key) => ({
                                    key,
                                    data: verses[key]
                                }));
                                const isVerseLoading = verseDataList.some(({ data }) => !data);
                                const hasAyah = verseDataList.some(({ data }) => data?.text);
                                const ruleKey = verseKeys.join("-") || `rule-${idx}`;

                                return (
                                    <article key={`${ruleKey}-${idx}`} className="rule-card">

                                        {/* Card Top Metadata */}
                                        <div className="rule-card-header">
                                            <div className="rule-surah-tag">
                                                <span className="surah-badge">
                                                    Surah {rule.surahName}
                                                </span>
                                                <span className="verse-key-badge">
                                                    {verseKeys.length === 1 ? "Ayah" : "Ayahs"} {verseLabel || "—"}
                                                </span>
                                            </div>

                                            {rule.ruleCategory && (
                                                <span className="rule-category-badge">
                                                    {rule.ruleCategory}
                                                </span>
                                            )}
                                        </div>

                                        {/* Ayah Display Section */}
                                        <div className="rule-ayah-box">
                                            <div className="ayah-box-label">
                                                <span>RELEVANT AYAH</span>
                                                {rule.affectedWord && (
                                                    <span className="focus-word-indicator">
                                                        Focus word: <strong dir="rtl">{rule.affectedWord}</strong>
                                                    </span>
                                                )}
                                            </div>

                                            {isVerseLoading ? (
                                                <div className="ayah-loading-skeleton">
                                                    <div className="skeleton-line shimmer"></div>
                                                    <div className="skeleton-line shimmer short"></div>
                                                </div>
                                            ) : hasAyah ? (
                                                <div className="ayah-text-wrapper">
                                                    {verseDataList.map(({ key, data }) => data?.text ? (
                                                        <div key={key}>
                                                            {renderAyahWithHighlight(
                                                            data.text,
                                                            rule.affectedWords?.[key] ?? rule.affectedWord,
                                                            data.id || key.split(":")[1]
                                                            )}
                                                        </div>
                                                    ) : (
                                                        <p key={key} className="ayah-placeholder-text">
                                                            Ayah {key} could not be loaded.
                                                        </p>
                                                    ))}
                                                </div>
                                            ) : (
                                                <div className="ayah-fallback-box">
                                                    {rule.affectedWord ? (
                                                        <p className="ayah-arabic-text" dir="rtl">
                                                            <mark className="affected-word-mark">
                                                                {rule.affectedWord}
                                                            </mark>
                                                        </p>
                                                    ) : (
                                                        <p className="ayah-placeholder-text">
                                                            {verseKeys.length === 1 ? "Ayah" : "Ayahs"} {verseLabel || "not specified"}
                                                        </p>
                                                    )}
                                                    <p className="ayah-load-hint">
                                                        (Make sure the backend server on port 5000 is running to display the complete verse text)
                                                    </p>
                                                </div>
                                            )}
                                        </div>

                                        {/* Rule Explanation Section */}
                                        <div className="rule-body">
                                            <h3 className="rule-title">
                                                {rule.ruleTitle}
                                            </h3>

                                            <div className="rule-explanation">
                                                <p style={{ whiteSpace: 'pre-line' }}>{rule.explanation}</p>
                                            </div>

                                            {rule.recordingNote && (
                                                <div className="rule-recitation-note">
                                                    <span className="note-label">Recitation Note:</span>
                                                    <p>{rule.recordingNote}</p>
                                                </div>
                                            )}
                                        </div>

                                    </article>
                                );
                            })}
                        </div>
                    )}

                </div>
            </main>

            <Footer />
        </>
    );
}

export default Juz;
