import { useState, useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import Footer from "../components/Footer";
import Navbar from "../components/Navbar";
import juzzRules from "../data/juzzRules.json";

function Quran() {
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [viewMode, setViewMode] = useState("3d"); // "3d" | "2d"
    const [isAutoRotating, setIsAutoRotating] = useState(true);
    const [rotation, setRotation] = useState(0);
    const [parallax, setParallax] = useState({ x: 0, y: 0 });
    const [hoveredJuz, setHoveredJuz] = useState(null);
    const [isDragging, setIsDragging] = useState(false);
    const [hasInteracted, setHasInteracted] = useState(false);

    const orbitRef = useRef(null);
    const dragStartRef = useRef({ x: 0, rot: 0, moved: false });
    const animFrameRef = useRef(null);

    const juzList = Array.from({ length: 30 }, (_, index) => index + 1);

    // Continuous smooth auto-rotation
    useEffect(() => {
        let lastTime = performance.now();

        const tick = (now) => {
            const dt = (now - lastTime) / 1000;
            lastTime = now;

            if (isAutoRotating && !isDragging && hoveredJuz === null && viewMode === "3d") {
                // ~7.5 degrees per second -> ~48s for complete 360-degree majestic revolution
                setRotation((prev) => (prev + 7.5 * dt) % 360);
            }

            animFrameRef.current = requestAnimationFrame(tick);
        };

        animFrameRef.current = requestAnimationFrame(tick);
        return () => {
            if (animFrameRef.current) {
                cancelAnimationFrame(animFrameRef.current);
            }
        };
    }, [isAutoRotating, isDragging, hoveredJuz, viewMode]);

    // Pointer / Touch drag handling
    const handlePointerDown = (e) => {
        if (e.button !== undefined && e.button !== 0) return;
        const clientX = e.clientX ?? (e.touches && e.touches[0].clientX);
        dragStartRef.current = {
            x: clientX,
            rot: rotation,
            moved: false
        };
        setIsDragging(true);
        setHasInteracted(true);
    };

    const handlePointerMove = (e) => {
        const clientX = e.clientX ?? (e.touches && e.touches[0].clientX);
        if (clientX === undefined) return;

        if (isDragging) {
            const deltaX = clientX - dragStartRef.current.x;
            if (Math.abs(deltaX) > 5) {
                dragStartRef.current.moved = true;
            }
            // Sensitivity: 1px = ~0.35 deg
            const newRot = (dragStartRef.current.rot + deltaX * 0.35) % 360;
            setRotation(newRot < 0 ? newRot + 360 : newRot);
        } else if (orbitRef.current && viewMode === "3d" && e.clientX !== undefined) {
            // Interactive 3D parallax tilt based on mouse position relative to center
            const rect = orbitRef.current.getBoundingClientRect();
            const relX = (e.clientX - (rect.left + rect.width / 2)) / (rect.width / 2);
            const relY = (e.clientY - (rect.top + rect.height / 2)) / (rect.height / 2);
            setParallax({
                x: Math.max(-1, Math.min(1, relX)) * 6.5,
                y: Math.max(-1, Math.min(1, relY)) * -5.5
            });
        }
    };

    const handlePointerUp = () => {
        setIsDragging(false);
    };

    const handlePointerLeave = () => {
        setIsDragging(false);
        setParallax({ x: 0, y: 0 });
    };

    // Prevent click routing if the user was dragging to rotate
    const handlePearlClick = (e) => {
        if (dragStartRef.current.moved) {
            e.preventDefault();
            e.stopPropagation();
        }
    };

    const pitch = viewMode === "3d" ? 55 + parallax.y : 0;
    const yaw = viewMode === "3d" ? parallax.x : 0;

    return (
        <>
            <Navbar />

            <main
                className={`quran-page ${
                    sidebarOpen ? "sidebar-expanded" : "sidebar-collapsed"
                }`}
            >
                {/* Collapsible Sidebar */}
                <aside className="juz-sidebar">
                    <div className="sidebar-header">
                        <div>
                            <span>QURAN</span>
                            <h2>Juz</h2>
                        </div>

                        <button
                            className="sidebar-close"
                            onClick={() => setSidebarOpen(false)}
                            aria-label="Close Juz sidebar"
                        >
                            ×
                        </button>
                    </div>

                    <Link to="/rules" className="sidebar-rules">
                        Initial &amp; Basic Rules
                    </Link>

                    <div className="sidebar-juz-list">
                        {juzList.map((number) => {
                            const rules = juzzRules[String(number)] || [];
                            return (
                                <Link
                                    key={number}
                                    to={`/juz/${number}`}
                                    className="sidebar-juz"
                                >
                                    <span>{String(number).padStart(2, "0")}</span>
                                    <span>Juz {number}</span>
                                    {rules.length > 0 && (
                                        <span className="sidebar-rule-dot" title={`${rules.length} critical recitation rules`}>
                                            ✦
                                        </span>
                                    )}
                                </Link>
                            );
                        })}
                    </div>
                </aside>

                {/* Sidebar toggle button */}
                {!sidebarOpen && (
                    <button
                        className="sidebar-open"
                        onClick={() => setSidebarOpen(true)}
                        aria-label="Open Juz sidebar"
                    >
                        ☰
                    </button>
                )}

                {/* Main 3D Orbit Celestial Section */}
                <section className="juz-section">
                    {/* Header */}
                    <div className="juz-header">
                        <p className="juz-orbit-eyebrow">THE SCATTERED PEARLS • CELESTIAL NAVIGATOR</p>
                        <h1>The 30 Pearls of the Quran</h1>
                        <span className="juz-orbit-subtitle">
                            An interactive 3D orbit of the 30 Juz. Drag to revolve the sphere and discover the critical points of recitation in <i>Hafs ‘an ‘Asim</i>.
                        </span>
                    </div>

                    {/* 3D Celestial Controls Bar */}
                    <div className="orbit-controls-bar">
                        <div className="orbit-mode-switch">
                            <button
                                className={`mode-toggle-btn ${viewMode === "3d" ? "active" : ""}`}
                                onClick={() => setViewMode("3d")}
                                title="Switch to 3D Celestial Orbit view"
                            >
                                <span className="mode-icon">✦</span> 3D Celestial
                            </button>
                            <button
                                className={`mode-toggle-btn ${viewMode === "2d" ? "active" : ""}`}
                                onClick={() => setViewMode("2d")}
                                title="Switch to Planar 2D Map view"
                            >
                                <span className="mode-icon">◉</span> Planar 2D
                            </button>
                        </div>

                        <div className="orbit-action-buttons">
                            <button
                                className="orbit-btn"
                                onClick={() => setIsAutoRotating(!isAutoRotating)}
                                title={isAutoRotating ? "Pause auto-rotation" : "Resume auto-rotation"}
                            >
                                {isAutoRotating ? "⏸ Pause" : "▶ Rotate"}
                            </button>
                            <button
                                className="orbit-btn"
                                onClick={() => {
                                    setRotation(0);
                                    setParallax({ x: 0, y: 0 });
                                }}
                                title="Reset orbit orientation"
                            >
                                ↺ Reset
                            </button>
                        </div>
                    </div>

                    {/* Drag Hint Banner (fades gently) */}
                    <div className={`orbit-hint-pill ${hasInteracted ? "faded" : ""}`}>
                        <span>✦ Click &amp; drag horizontally to spin the 3D pearls</span>
                    </div>

                    {/* 3D Orbit Viewport */}
                    <div
                        className={`juz-orbit-viewport ${isDragging ? "is-dragging" : ""}`}
                        ref={orbitRef}
                        onMouseDown={handlePointerDown}
                        onMouseMove={handlePointerMove}
                        onMouseUp={handlePointerUp}
                        onMouseLeave={handlePointerLeave}
                        onTouchStart={handlePointerDown}
                        onTouchMove={handlePointerMove}
                        onTouchEnd={handlePointerUp}
                    >
                        {/* Ambient Celestial Glow Behind the Orbit */}
                        <div className="orbit-ambient-glow" aria-hidden="true"></div>

                        {/* 3D Scene Root */}
                        <div
                            className={`orbit-3d-scene ${viewMode === "3d" ? "mode-3d" : "mode-2d"}`}
                            style={{
                                "--pitch": `${pitch}deg`,
                                "--yaw": `${yaw}deg`,
                                "--rot": `${rotation}deg`
                            }}
                        >
                            {/* Ground Reflection / Planetary Shadow */}
                            <div className="orbit-ground-shadow" aria-hidden="true"></div>

                            {/* The 3D Orbital Plane (holds rings and pearls) */}
                            <div className="orbit-plane">
                                {/* Concentric Celestial Astrolabe Rings */}
                                <div className="orbit-astrolabe-outer" aria-hidden="true">
                                    <span className="astro-marker m-north">0°</span>
                                    <span className="astro-marker m-east">90°</span>
                                    <span className="astro-marker m-south">180°</span>
                                    <span className="astro-marker m-west">270°</span>
                                </div>

                                <div className="orbit-pearl-track" aria-hidden="true"></div>
                                <div className="orbit-astrolabe-inner" aria-hidden="true"></div>
                                <div className="orbit-center-corona" aria-hidden="true"></div>

                                {/* Central Core: Initial & Basic Rules */}
                                <Link
                                    to="/rules"
                                    className="rules-center-3d"
                                    title="Initial & Basic Rules of Hafs Recitation"
                                >
                                    <div className="rules-center-glow"></div>
                                    <div className="rules-center-content">
                                        <span>Initial</span>
                                        <strong className="center-symbol">&amp;</strong>
                                        <span>Basic Rules</span>
                                    </div>
                                    <div className="rules-center-rim"></div>
                                </Link>

                                {/* The 30 Floating Pearls */}
                                {juzList.map((number) => {
                                    const rules = juzzRules[String(number)] || [];
                                    const hasRules = rules.length > 0;
                                    const i = number - 1;
                                    const isHovered = hoveredJuz === number;

                                    return (
                                        <div
                                            key={number}
                                            className="juz-pearl-anchor"
                                            style={{
                                                "--i": i
                                            }}
                                        >
                                            <Link
                                                to={`/juz/${number}`}
                                                className={`juz-pearl-button ${hasRules ? "has-rules" : ""} ${isHovered ? "is-hovered" : ""}`}
                                                onClickCapture={handlePearlClick}
                                                onMouseEnter={() => setHoveredJuz(number)}
                                                onMouseLeave={() => setHoveredJuz(null)}
                                                aria-label={`Juz ${number}${hasRules ? ` - ${rules.length} critical rules recorded` : ""}`}
                                            >
                                                {/* Pearl Shell Surface */}
                                                <span className="pearl-specular-highlight"></span>
                                                <span className="pearl-number">
                                                    {String(number).padStart(2, "0")}
                                                </span>

                                                {/* Golden Diamond Crown for Juz with Critical Rules */}
                                                {hasRules && (
                                                    <span className="pearl-gem-indicator" title={`${rules.length} critical points`}>
                                                        ◇
                                                    </span>
                                                )}

                                                {/* 3D Depth Pearl Glow */}
                                                <span className="pearl-ambient-halo"></span>

                                                {/* Floating 3D Tooltip Preview */}
                                                {isHovered && (
                                                    <div className="pearl-tooltip" role="tooltip">
                                                        <div className="tooltip-top-row">
                                                            <span className="tooltip-juz-title">JUZ {number}</span>
                                                            {hasRules && (
                                                                <span className="tooltip-count-badge">
                                                                    ✨ {rules.length} Rule{rules.length > 1 ? "s" : ""}
                                                                </span>
                                                            )}
                                                        </div>

                                                        {hasRules ? (
                                                            <div className="tooltip-rule-preview">
                                                                <div className="tooltip-surah-line">
                                                                    Surah {rules[0].surahName} ({rules[0].verseKey})
                                                                </div>
                                                                <div className="tooltip-rule-name">
                                                                    {rules[0].ruleTitle}
                                                                </div>
                                                            </div>
                                                        ) : (
                                                            <div className="tooltip-empty-hint">
                                                                Click to explore ayahs in Hafs
                                                            </div>
                                                        )}

                                                        <div className="tooltip-arrow"></div>
                                                    </div>
                                                )}
                                            </Link>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    </div>

                    {/* Legend Footer */}
                    <div className="orbit-legend">
                        <div className="legend-item">
                            <span className="legend-pearl has-rules">
                                <span className="legend-gem">◇</span>
                            </span>
                            <span>Juz with Critical Recitation Rules (Juz 1, 2, 12...)</span>
                        </div>
                        <div className="legend-item">
                            <span className="legend-pearl"></span>
                            <span>Standard Juz</span>
                        </div>
                    </div>
                </section>
            </main>

            <Footer />
        </>
    );
}

export default Quran;