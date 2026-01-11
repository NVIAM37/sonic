import React, { useRef } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';

const ProjectDetail = ({ project, onClose, theme }) => {
    const containerRef = useRef(null);

    // Contextual Data (Mock data for now, could be moved to a data file)
    const projectData = {
        tomorrowland: {
            title: "Tomorrowland",
            year: "2020 - ONGOING",
            description: "A digital revolution for the world's most magical festival. We created a fully immersive 3D island where millions of people gathered to celebrate music, unity, and life.",
            tech: ["WebGL", "React Three Fiber", "Global Scale"]
        },
        'navy-pier': {
            title: "Navy Pier",
            year: "2021",
            description: "Reimagining Chicago's iconic landmark for the digital age. A serenity-focused web experience that connects the urban landscape with the calming nature of the lake.",
            tech: ["Interactive Map", "Sound Design", "Accessibility"]
        },
        'msi-chicago': {
            title: "MSI Chicago",
            year: "2022",
            description: "Bring science to life with the Museum of Science and Industry. An award-winning platform that turns browsing into discovery.",
            tech: ["Educational Tech", "3D Artifacts", "Mobile First"]
        },
        phone: {
            title: "This Was Louise’s Phone",
            year: "2019",
            description: "An emotional journey through digital archaeology. Uncovering the stories left behind in our devices.",
            tech: ["Storytelling", "Audio Experiential", "Archive"]
        },
        kikk: {
            title: "KIKK Festival 2018",
            year: "2018",
            description: "A playground for the creative community. We designed a glitch-art inspired universe for the festival of digital cultures.",
            tech: ["Creative Coding", "Glitch Art", "Festival App"]
        },
        kennedy: {
            title: "The Kennedy Center",
            year: "2020",
            description: "Honoring the arts in a virtual space. A monumental digital presence for America's cultural center.",
            tech: ["Virtual Tour", "Live Streaming", "Heritage"]
        },
        opera: {
            title: "Royal Opera Of Wallonia",
            year: "2023",
            description: "Classic meets contemporary. Bringing the drama and grandeur of the opera to a global audience.",
            tech: ["High Fidelity Video", "Ticketing", "Classical Art"]
        }
    };

    const data = projectData[project] || { title: project, description: "Project Details...", year: "N/A", tech: [] };

    useGSAP(() => {
        // Entry Animation
        gsap.fromTo(containerRef.current,
            { opacity: 0, backdropFilter: "blur(0px)" },
            { opacity: 1, backdropFilter: "blur(20px)", duration: 0.5, ease: "power2.out" }
        );

        gsap.fromTo(".detail-content > *",
            { y: 50, opacity: 0 },
            { y: 0, opacity: 1, duration: 0.6, stagger: 0.1, delay: 0.2, ease: "back.out(1.7)" }
        );
    }, []);

    const handleClose = () => {
        // Exit Animation
        gsap.to(containerRef.current, {
            opacity: 0,
            backdropFilter: "blur(0px)",
            duration: 0.4,
            ease: "power2.in",
            onComplete: onClose
        });
    };

    return (
        <div ref={containerRef} style={{
            position: 'fixed',
            top: 0,
            left: 0,
            width: '100vw',
            height: '100vh',
            background: `rgba(0,0,0,0.6)`, // Semi-transparent black
            zIndex: 2000,
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            color: 'white',
            overflow: 'hidden'
        }}>
            <button onClick={handleClose} style={{
                position: 'absolute',
                top: '40px',
                right: '40px',
                background: 'none',
                border: 'none',
                color: 'white',
                fontSize: '2rem',
                cursor: 'pointer',
                zIndex: 2001,
                opacity: 0.8
            }}>✕</button>

            <div className="detail-content" style={{
                maxWidth: '800px',
                padding: '40px',
                textAlign: 'center',
                border: `1px solid ${theme?.color || 'rgba(255,255,255,0.2)'}`,
                borderRadius: '30px',
                background: 'rgba(255,255,255,0.05)',
                boxShadow: `0 0 50px ${theme?.color ? theme.color + '40' : 'rgba(0,0,0,0.5)'}` // Glow based on theme
            }}>
                <h4 style={{
                    fontSize: '1rem',
                    letterSpacing: '4px',
                    textTransform: 'uppercase',
                    color: theme?.color || '#aaa',
                    marginBottom: '20px'
                }}>{data.year}</h4>

                <h1 style={{
                    fontSize: '4rem',
                    fontFamily: 'serif', // Assuming a serif font matches the vibe
                    marginBottom: '30px',
                    lineHeight: 1
                }}>{data.title}</h1>

                <p style={{
                    fontSize: '1.2rem',
                    lineHeight: '1.6',
                    color: '#ddd',
                    marginBottom: '40px',
                    maxWidth: '600px',
                    marginLeft: 'auto',
                    marginRight: 'auto'
                }}>{data.description}</p>

                <div style={{ display: 'flex', gap: '20px', justifyContent: 'center' }}>
                    {data.tech && data.tech.map((item, i) => (
                        <span key={i} style={{
                            padding: '8px 20px',
                            borderRadius: '50px',
                            border: '1px solid rgba(255,255,255,0.2)',
                            fontSize: '0.9rem',
                            background: 'rgba(0,0,0,0.3)'
                        }}>{item}</span>
                    ))}
                </div>
            </div>
        </div>
    );
};

export default ProjectDetail;
