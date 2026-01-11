import './App.css'
import { Canvas } from '@react-three/fiber'
import AudioManager from './components/AudioManager'
import { Environment } from '@react-three/drei'
import Sentinel from './components/Sentinel'
import { useState, useRef, useEffect } from 'react'
import { generateMusic } from './services/elevenlabs'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'
import ProjectDetail from './components/ProjectDetail'

function App() {
  const [audioUrl, setAudioUrl] = useState(null)
  const [isLoading, setIsLoading] = useState(false)
  const [currentTrack, setCurrentTrack] = useState(null)
  const [activeDescription, setActiveDescription] = useState("")
  const [isDemoMode, setIsDemoMode] = useState(false)
  const [activeProject, setActiveProject] = useState(null)
  const audioRef = useRef(null)
  const containerRef = useRef(null)

  // iTunes-Friendly Search Terms
  const prompts = {
    tomorrowland: "Tomorrowland Festival Anthem",
    'navy-pier': "Relaxing Lake Ambience",
    'msi-chicago': "Sci-Fi Cinematic Soundtrack",
    phone: "Vintage Jazz Trumpet",
    kikk: "Glitch Electronic Experimental",
    kennedy: "Orchestral Patriotic Film Score",
    opera: "Opera Sings"
  }

  // Dynamic Descriptions for UI
  const descriptions = {
    tomorrowland: "Experience the pulse of the world's largest electronic festival. Energy, light, and sound converge.",
    'navy-pier': "A moment of calm by the water. The city skyline fades into the gentle horizon.",
    'msi-chicago': "Explore the cutting edge of science and industry. Where the future is built today.",
    phone: "A story lost in time. Fragments of memory captured in a digital echo.",
    kikk: "Creative cultures colliding in a digital playground. Art meets technology.",
    kennedy: "A monument to history and culture. The stage is set for greatness.",
    opera: "The curtains rise. A timeless performance echoing through the halls of history."
  }

  // Subtle Mood Configuration (Subtle color tints & intensity)
  const moodConfig = {
    tomorrowland: { color: "#e0ffe8", intensity: 7 }, // Mint tint
    'navy-pier': { color: "#fff0e0", intensity: 5 }, // Warm tint
    'msi-chicago': { color: "#e0f7ff", intensity: 6 }, // Cool tint
    phone: { color: "#fff5e0", intensity: 5 }, // Sepia tint
    kikk: { color: "#f0e0ff", intensity: 6 }, // Lavender tint
    kennedy: { color: "#fff", intensity: 7 }, // Bright White
    opera: { color: "#ffe0e0", intensity: 6 }, // Rose tint
    default: { color: "#ffffff", intensity: 5 }
  }

  // Get current mood or default
  const currentMood = currentTrack ? moodConfig[currentTrack] : moodConfig.default;

  useGSAP(() => {
    // Subtle "Breathing" Pulse for Background
    if (currentTrack && !isLoading) {
      gsap.to(".visual-overlay", {
        opacity: 0.2, // Pulse up to 0.2
        duration: 2,
        ease: "sine.inOut",
        yoyo: true,
        repeat: -1
      });
    } else {
      gsap.to(".visual-overlay", {
        opacity: 0.1, // Settle at 0.1
        duration: 1,
        overwrite: true
      });
    }
  }, [currentTrack, isLoading])

  const handleSectionHover = async (id) => {
    // Prevent re-triggering if already on this track
    if (currentTrack === id) return;

    setCurrentTrack(id)
    setActiveDescription(descriptions[id] || "")

    // 1. UI ANIMATION: Zoom Effect
    // Reset all images first
    gsap.to(".images img", { scale: 1, duration: 0.5 })
    // Zoom the active one
    gsap.to(`.images #${id} `, { scale: 1.1, duration: 8, ease: "power1.out" })

    // 2. TEXT ANIMATION
    gsap.fromTo(".dynamic-description",
      { opacity: 0, y: 20 },
      { opacity: 1, y: 0, duration: 0.8, delay: 0.2 }
    )

    // 3. MUSIC GENERATION
    if (isLoading) return;

    setIsLoading(true)
    // Indicate loading
    gsap.to(".music-indicator", { opacity: 1, scale: 1.05, duration: 0.3 })

    try {
      // Stop current audio if playing to prepare for switch
      if (audioRef.current) {
        audioRef.current.pause();
      }

      const prompt = prompts[id] || "Cinematic background music.";
      console.log(`Generating music for ${id}...`);

      const audioUrlResult = await generateMusic(prompt);

      let url;
      if (typeof audioUrlResult === 'string') {
        url = audioUrlResult;
      } else if (audioUrlResult instanceof Blob) {
        url = URL.createObjectURL(audioUrlResult);
      } else {
        console.warn("Unexpected audio result type", audioUrlResult);
        url = null;
      }

      // Revoke old URL to free memory only if it was a blob url (simple check if starts with blob:)
      if (audioUrl && audioUrl.startsWith('blob:')) {
        URL.revokeObjectURL(audioUrl);
      }

      if (url) {
        setAudioUrl(url)
        setIsDemoMode(false) // API worked
      } else {
        throw new Error("No audio URL returned");
      }

      // Visual feedback: Text Glow
      gsap.to(`.title[img - title= "${id}"]h1`, {
        textShadow: "0px 0px 40px rgba(0,255,200, 0.9)",
        color: "#dbf9ff",
        duration: 0.5,
        yoyo: true,
        repeat: 1
      })

    } catch (err) {
      console.error("Failed to generate music", err)

      // Handle 402 Payment Required (Free Tier Limit / No Credit)
      if (err && (err.statusCode === 402 || (err.message && err.message.includes('402')) || (err.body && err.body.detail && err.body.detail.status === 'limited_access'))) {
        console.warn("ElevenLabs API Limit Reached (402). Switching to Demo Mode (Synth).");
        setIsDemoMode(true);

        // No external URL needed, as AudioManager synthesis handles the ambience
        setAudioUrl(null);

        // Visual feedback: Text Glow (Gold for Demo)
        gsap.to(`.title[img - title= "${id}"]h1`, {
          textShadow: "0px 0px 40px rgba(255,200,0, 0.9)",
          color: "#fff8db",
          duration: 0.5,
          yoyo: true,
          repeat: 1
        })
      }

    } finally {
      setIsLoading(false)
      gsap.to(".music-indicator", { opacity: 0.8, scale: 1 })
    }
  }

  // Effect to play audio when url changes
  useEffect(() => {
    if (audioUrl && audioRef.current) {
      audioRef.current.src = audioUrl;
      audioRef.current.play()
        .then(() => console.log("Audio playing (Demo/Generated)"))
        .catch(e => console.log("Audio play failed/interrupted", e));
    }
  }, [audioUrl])


  return (
    <>
      <AudioManager />

      <audio ref={audioRef} loop style={{ display: 'none' }} />

      {/* Dynamic Description Widget */}
      <div className="dynamic-description" style={{
        position: 'fixed',
        top: '50%',
        right: '5%',
        transform: 'translateY(-50%)',
        width: '300px',
        color: 'white',
        zIndex: 10,
        textAlign: 'right',
        pointerEvents: 'none',
        opacity: 0
      }}>
        <h2 style={{ fontSize: '1.2rem', marginBottom: '1rem', color: '#888', textTransform: 'uppercase', letterSpacing: '2px' }}>
          {currentTrack ? "Theme" : ""}
        </h2>
        <p style={{ fontSize: '1.5rem', lineHeight: '1.4', fontWeight: '300', textShadow: '0 2px 10px rgba(0,0,0,0.5)' }}>
          {activeDescription}
        </p>
      </div>

      {/* Music Status Indicator */}
      <div className="music-indicator" style={{
        position: 'fixed',
        bottom: '30px',
        right: '30px',
        zIndex: 1000,
        color: 'white',
        background: 'rgba(0,0,0,0.4)',
        backdropFilter: 'blur(12px)',
        padding: '12px 24px',
        borderRadius: '30px',
        fontFamily: 'monospace',
        border: isDemoMode ? '1px solid rgba(255,200,0,0.5)' : '1px solid rgba(255,255,255,0.1)',
        boxShadow: '0 4px 30px rgba(0, 0, 0, 0.1)',
        opacity: 0.8,
        transition: 'all 0.3s ease',
        pointerEvents: 'none',
        display: 'flex',
        alignItems: 'center',
        gap: '12px'
      }}>
        {isLoading ? (
          <>
            <span className="loader-spin">◍</span>
            <span style={{ color: '#aaa' }}>Weaving soundscape...</span>
          </>
        ) : currentTrack ? (
          <>
            <span className="equalizer-anim" style={{ color: isDemoMode ? 'gold' : 'white' }}>llı</span>
            <span>
              {isDemoMode ? "Demo Mode: " : "Now Playing: "}
              <strong style={{ color: isDemoMode ? 'gold' : '#fff' }}>{currentTrack.replace('-', ' ').toUpperCase()}</strong>
            </span>
          </>
        ) : (
          <>
            <span>👆</span> Hover themes to generate
          </>
        )}
      </div>

      <main ref={containerRef}>
        {activeProject && (
          <ProjectDetail
            project={activeProject}
            theme={moodConfig[activeProject] || moodConfig.default}
            onClose={() => setActiveProject(null)}
          />
        )}
        <div className="images">
          <img id='tomorrowland' src="/tommorowland.png" alt="" />
          <img id='navy-pier' src="/navy-pier.png" alt="" />
          <img id='msi-chicago' src="/msi-chicago.png" alt="" />
          <img id='phone' src="/phone.png" alt="" />
          <img id='kikk' src="/kikk.png" alt="" />
          <img id='kennedy' src="/kennedy.png" alt="" />
          <img id='opera' src="/opera.png" alt="" />
        </div>
        <Canvas
          id='canvas-elem'
          style={{
            height: "100vh",
            width: "100vw",
            position: "fixed",
            top: 0,
            left: 0,
            zIndex: 1,
          }} >
          <Sentinel mood={currentMood} />
        </Canvas>
        <section id='section-1' >
          <nav>
            <div className="nav-elem">
              <svg xmlns="http://www.w3.org/2000/svg" fill='white' viewBox="0 0 401.23099 116.838">
                <path d="M97.9212,84.4793c0-13.21301-7.2132-23.3924-25.54961-23.3924h-19.6172v46.7851h19.6172c18.3364,0,25.54961-10.1797,25.54961-23.3927Zm-13.3478,0c0,9.2356-5.1908,12.6737-12.404,12.6737h-6.6739v-25.3474h6.6739c7.2132,0,12.404,3.4381,12.404,12.6737Z"></path>
                <path d="M100.972,107.872h37.078v-10.6516h-24.33701v-8.0222h21.37v-10.112h-21.37v-7.348h23.73v-10.6513h-36.47099v46.7851Z"></path>
                <path d="M181.211,77.3335c0-11.7973-7.55-16.2466-19.28-16.2466h-20.29199v46.7851h12.741v-14.2919h7.55099c11.73,0,19.28-4.4493,19.28-16.2466Zm-13.213,0c0,4.5841-2.157,6.47169-7.34801,6.47169h-6.26999v-12.9434h6.26999c5.19101,0,7.34801,1.8876,7.34801,6.4717Z"></path>
                <path d="M182.601,72.0079h14.76401v35.86411h12.741v-35.86411h14.763v-10.921h-42.26801v10.921Z"></path>
                <path d="M219.575,101.66c0,4.23399,3.427,7.661,7.661,7.661,4.233,0,7.694-3.427,7.694-7.661,0-4.23331-3.461-7.69421-7.694-7.69421-4.23399,0-7.661,3.4609-7.661,7.69421Zm1.478,0c0-3.4941,2.755-6.35011,6.183-6.35011,3.427,0,6.216,2.856,6.216,6.35011,0,3.495-2.789,6.31699-6.216,6.31699-3.42799,0-6.183-2.822-6.183-6.31699Zm2.58701,3.797h2.42v-2.621h1.377l1.44501,2.621h2.621l-1.74701-3.091c.806-.336,1.41101-1.243,1.41101-2.251,0-1.781-1.14201-2.6211-3.091-2.6211h-4.436v7.9631Zm5.07401-5.309c0,.639-.403,.908-1.17601,.908h-1.478v-1.6804h1.478c.77301,0,1.17601,.2016,1.17601,.7724Z"></path>
                <path d="M48.0438,24.4527C48.0438,11.1965,40.807,.98386,22.4106,.98386H2.72925V47.9216H22.4106c18.3964,0,25.6332-10.2127,25.6332-23.4689Zm-13.3915,0c0,9.2658-5.2078,12.7152-12.4446,12.7152h-6.6957V11.7376h6.6957c7.2368,0,12.4446,3.4493,12.4446,12.7151Z"></path>
                <path d="M99.8921,24.4527C99.8921,9.84386,90.8292,.17226,75.2734,.17226s-24.6186,9.6716-24.6186,24.28044,9.0629,24.2805,24.6186,24.2805,24.6187-9.6716,24.6187-24.2805Zm-13.4591,0c0,7.8455-4.2609,13.5944-11.1596,13.5944s-11.1595-5.7489-11.1595-13.5944,4.2609-13.5943,11.1595-13.5943,11.1596,5.7488,11.1596,13.5943Z"></path>
                <path d="M175.40601,48.7332c12.715,0,20.696-5.9517,20.696-15.4205,0-7.7102-5.073-11.7006-12.98601-13.3238l-10.145-2.0966c-4.058-.8116-5.27499-2.0967-5.27499-4.1933,0-2.2996,2.367-4.1933,6.62801-4.1933,4.73399,0,8.183,2.029,8.52199,6.2899h12.57901c0-11.22716-9.468-15.62334-21.16901-15.62334-11.22699,0-19.411,5.61359-19.411,14.74414,0,7.7102,5.073,11.7006,12.98599,13.3238l10.145,2.0967c4.058,.8116,5.27501,2.0966,5.27501,4.1932,0,2.9759-2.908,4.6668-7.507,4.6668-5.20801,0-8.99501-2.7054-9.26601-7.575h-12.58c.27101,10.5508,7.44,17.1113,21.50801,17.1113Z"></path>
                <path d="M196.80901,11.9405h14.812V47.9216h12.782V11.9405h14.812V.98386h-42.40599V11.9405Z"></path>
                <path d="M263.302,48.7332c13.59399,0,21.16901-6.1547,21.16901-20.4254V.98386h-12.78302V28.3078c0,6.29-3.17899,9.5364-8.38599,9.5364-5.276,0-8.455-3.2464-8.455-9.5364V.98386h-12.782V28.3078c0,14.2707,7.575,20.4254,21.237,20.4254Z"></path>
                <path d="M332.995,24.4527c0-13.2562-7.237-23.46884-25.633-23.46884h-19.68201V47.9216h19.68201c18.396,0,25.633-10.2127,25.633-23.4689Zm-13.39099,0c0,9.2658-5.20801,12.7152-12.44501,12.7152h-6.69598V11.7376h6.69598c7.237,0,12.44501,3.4493,12.44501,12.7151Z"></path>
                <path d="M335.90399,47.9216h12.78302V.98386h-12.78302V47.9216Z"></path>
                <path d="M401.23099,24.4527c0-14.60884-9.06299-24.28044-24.61899-24.28044s-24.61899,9.6716-24.61899,24.28044,9.06299,24.2805,24.61899,24.2805,24.61899-9.6716,24.61899-24.2805Zm-13.45999,0c0,7.8455-4.26001,13.5944-11.159,13.5944s-11.16-5.7489-11.16-13.5944,4.26102-13.5943,11.16-13.5943,11.159,5.7488,11.159,13.5943Z"></path>
                <path d="M128.905,30.638h10.41501c-1.21701,4.802-5.74901,7.5074-11.22701,7.5074-7.169,0-11.904-5.2754-11.904-13.8649,0-7.8455,4.32899-13.5944,11.769-13.5944,4.464,0,8.31899,1.8938,9.40099,6.1547h13.59401c-1.48801-10.68614-10.88901-16.8408-23.26601-16.8408-15.758,0-24.95699,9.67161-24.95699,24.2805,0,14.6765,9.46899,24.2805,22.184,24.2805,7.237,0,11.76801-2.7054,14.88-6.5605v5.7489h11.29399V21.3046h-22.183v9.3334Z"></path>
                <path d="M30.4351,61.1758h-10.4155L0,116.838H10.3479L30.4351,61.1758Z"></path>
              </svg>
            </div>
            <div className="nav-elem">
              <i className="ri-arrow-right-s-line"></i> Our Show reel
            </div>
            <div className="nav-elem">
              <i className="ri-menu-3-line"></i>
            </div>
          </nav>
          <div className="middle">
            <div className="left">
              <h1>WE <br /> Make <br /> Good <br />Shit</h1>
            </div>
            <div className="right"></div>
          </div>
          <div className="bottom">
            <div className="left"></div>
            <div className="right">
              <p>
                Dogstudio is a multidisciplinary <br />
                creative studio at the intersection <br />
                of art, design and technology.
              </p>
            </div>
          </div>

          <div className="first-line"></div>
          <div className="second-line"></div>

        </section>
        <section id='section-2' >
          <div className="titles">
            <div
              img-title="tomorrowland"
              className="title"
              onMouseEnter={() => handleSectionHover('tomorrowland')}
              onClick={() => setActiveProject('tomorrowland')}
              style={{ cursor: 'pointer' }}
            >
              <small>2020 - ONGOING</small>
              <h1>Tomorrowland</h1>
            </div>
            <div
              img-title="navy-pier"
              className="title"
              onMouseEnter={() => handleSectionHover('navy-pier')}
              onClick={() => setActiveProject('navy-pier')}
              style={{ cursor: 'pointer' }}
            >
              <small>2020 - ONGOING</small>
              <h1> Navy Pier</h1>
            </div>
            <div
              img-title="msi-chicago"
              className="title"
              onMouseEnter={() => handleSectionHover('msi-chicago')}
              onClick={() => setActiveProject('msi-chicago')}
              style={{ cursor: 'pointer' }}
            >
              <small>2020 - ONGOING</small>
              <h1>  MSI Chicago</h1>
            </div>
            <div
              img-title="phone"
              className="title"
              onMouseEnter={() => handleSectionHover('phone')}
              onClick={() => setActiveProject('phone')}
              style={{ cursor: 'pointer' }}
            >
              <small>2020 - ONGOING</small>
              <h1>This Was Louise’s Phone</h1>
            </div>
            <div
              img-title="kikk"
              className="title"
              onMouseEnter={() => handleSectionHover('kikk')}
              onClick={() => setActiveProject('kikk')}
              style={{ cursor: 'pointer' }}
            >
              <small>2020 - ONGOING</small>
              <h1>KIKK Festival 2018</h1>
            </div>
            <div
              img-title="kennedy"
              className="title"
              onMouseEnter={() => handleSectionHover('kennedy')}
              onClick={() => setActiveProject('kennedy')}
              style={{ cursor: 'pointer' }}
            >
              <small>2020 - ONGOING</small>
              <h1>The Kennedy Center</h1>
            </div>
            <div
              img-title="opera"
              className="title"
              onMouseEnter={() => handleSectionHover('opera')}
              onClick={() => setActiveProject('opera')}
              style={{ cursor: 'pointer' }}
            >
              <small>2020 - ONGOING</small>
              <h1>Royal Opera Of Wallonia</h1>
            </div>
          </div>


        </section>
        <section id='section-3' >
          <div className="visual-overlay" style={{
            position: 'fixed',
            top: 0,
            left: 0,
            width: '100vw',
            height: '100vh',
            pointerEvents: 'none',
            background: currentTrack === 'tomorrowland' ? 'radial-gradient(circle at 80% 80%, rgba(0,255,136,0.1), transparent 50%)' :
              currentTrack === 'navy-pier' ? 'radial-gradient(circle at 80% 80%, rgba(0,100,255,0.15), transparent 50%)' :
                currentTrack === 'opera' ? 'radial-gradient(circle at 80% 80%, rgba(255,0,0,0.1), transparent 50%)' :
                  'none',
            transition: 'background 2s ease'

          }}></div>
        </section>
      </main>
    </>
  )
}

export default App
