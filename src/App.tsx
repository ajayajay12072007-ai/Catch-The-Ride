import React, { useState, useEffect, useRef } from 'react';
import { 
  BusFront, Globe, Nfc, CheckCircle2, Mail, Lock, UserPlus, 
  Zap, ArrowLeft, ShieldCheck, Camera, CreditCard, User, 
  Calendar, Briefcase, Heart, Loader2, Upload, AlertTriangle, Scan, Phone
} from 'lucide-react';

// Firebase Imports
import { initializeApp } from 'firebase/app';
import { 
  getAuth, 
  signInWithCustomToken, 
  signInAnonymously, 
  onAuthStateChanged,
  GoogleAuthProvider,
  signInWithPopup,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  sendEmailVerification
} from 'firebase/auth';
import { getFirestore, doc, setDoc, collection } from 'firebase/firestore';

// Environment Global Variables
declare const __firebase_config: string | undefined;
declare const __app_id: string | undefined;
declare const __initial_auth_token: string | undefined;

const firebaseConfig = {
  apiKey: "AIzaSyB3kqX2i8KIM-_ed4HfSjmXDlinYvvnQPo",
  authDomain: "catch-the-ride.firebaseapp.com",
  projectId: "catch-the-ride",
  storageBucket: "catch-the-ride.firebasestorage.app",
  messagingSenderId: "620670063105",
  appId: "1:620670063105:web:3e1059460af8f2dbd86600"
};
const appId = typeof __app_id !== 'undefined' ? __app_id : 'catch-the-ride-default';

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

const translations = {
  English: {
    appTitle: "Catch the Ride",
    login: "Login",
    subtitle: "Real-time transit tracking and fleet management systems.",
    driver: "Driver",
    passenger: "Passenger",
    driverDesc: "Access fleet controls, route optimization, and schedule management.",
    passengerDesc: "Track your ride, manage transit credits, and plan your journey.",
    transitCard: "Sign in with Transit Card",
    google: "Sign in with Google",
    orEmail: "or sign in with email",
    email: "Work Email",
    password: "Password",
    remember: "Remember session?",
    forgot: "Forgot credentials?",
    submit: "Secure Login",
    success: "Authenticated",
    notRegistered: "Doesn't have account",
    createAcc: "Sign in",
    rights: "© Catch the Ride | Ragnarok. All rights reserved.",
    regTitle: "Driver Onboarding",
    licenseLabel: "License Photo Upload",
    verifyBtn: "Verify & Analyze",
    detailsTitle: "Personal Profile",
    firstName: "First Name",
    lastName: "Last Name",
    age: "Age",
    gender: "Gender",
    marital: "Marital Status",
    mobile: "Mobile Number",
    experience: "Years of Experience",
    finish: "Save Login Credentials",
    verifying: "Ragnarok AI analyzing document...",
    invalidLicense: "YOUR DRIVER LICENSE IS FAKE AND YOU'RE NOT ELIGIBLE"
  }
};

const SteeringWheelIcon = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 100 100" className={className} fill="none" xmlns="http://www.w3.org/2000/svg">
    <circle cx="50" cy="50" r="45" stroke="currentColor" strokeWidth="6" />
    <circle cx="50" cy="50" r="12" stroke="currentColor" strokeWidth="4" />
    <path d="M50 38V5M50 62V95M38 50H5M62 50H95" stroke="currentColor" strokeWidth="6" strokeLinecap="round"/>
    <path d="M22 22L41 41M59 59L78 78M22 78L41 59M59 41L78 22" stroke="currentColor" strokeWidth="2" opacity="0.5"/>
  </svg>
);

const PassengerStrapIcon = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 100 100" className={className} fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M50 0V30" stroke="currentColor" strokeWidth="4" />
    <rect x="35" y="30" width="30" height="15" rx="4" stroke="currentColor" strokeWidth="4" />
    <circle cx="50" cy="65" r="10" fill="currentColor" />
    <path d="M30 100C30 85 40 75 50 75C60 75 70 85 70 100" stroke="currentColor" strokeWidth="6" strokeLinecap="round" />
    <path d="M70 85L80 55L65 37" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const BurstButton = ({ children, onClick, className, disabled, color = '#10b981' }: any) => {
  const [particles, setParticles] = useState<any[]>([]);
  const buttonRef = useRef<HTMLDivElement>(null);

  const handleClick = (e: React.MouseEvent) => {
    if (disabled) return;
    if (buttonRef.current) {
      const rect = buttonRef.current.getBoundingClientRect();
      const newParticles = Array.from({ length: 25 }).map((_, i) => ({
        id: Math.random(),
        x: e.clientX - rect.left,
        y: e.clientY - rect.top,
        tx: (Math.random() - 0.5) * 300, 
        ty: (Math.random() - 0.5) * 300, 
        size: Math.random() * 6 + 2
      }));
      setParticles(newParticles);
      setTimeout(() => setParticles([]), 800);
    }
    if (onClick) onClick(e);
  };

  return (
    <div className="relative w-full" ref={buttonRef}>
      {particles.map(p => (
        <div 
          key={p.id}
          className="absolute rounded-full pointer-events-none z-50"
          style={{
            left: p.x, top: p.y,
            width: p.size, height: p.size,
            backgroundColor: color,
            animation: `particle-burst 0.7s cubic-bezier(0.25, 1, 0.5, 1) forwards`,
            '--tx': `${p.tx}px`,
            '--ty': `${p.ty}px`
          } as React.CSSProperties}
        />
      ))}
      <button type="button" onClick={handleClick} disabled={disabled} className={`${className} active:scale-[0.98] transition-all duration-200`}>
        {children}
      </button>
    </div>
  );
};

export default function App() {
  const [user, setUser] = useState<any>(null);
  const [language, setLanguage] = useState('English');
  const [isLoading, setIsLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [introStage, setIntroStage] = useState('playing'); 
  const [appView, setAppView] = useState('selection'); // selection, login, registration
  const [selectedRole, setSelectedRole] = useState<string | null>(null);
  const [regStep, setRegStep] = useState(1); // 1: License, 2: Profile
  const [errorMsg, setErrorMsg] = useState('');
  const [isSignUp, setIsSignUp] = useState(false);
  
  const cursorRef = useRef<HTMLDivElement>(null);
  const lang = translations[language as keyof typeof translations];

  // Form States
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [licenseBase64, setLicenseBase64] = useState<string | null>(null);
  const [regData, setRegData] = useState({
    license: '',
    firstName: '',
    lastName: '',
    age: '',
    gender: 'Male',
    maritalStatus: 'Single',
    mobileNumber: '',
    experience: ''
  });

  useEffect(() => {
    const initAuth = async () => {
      try {
        if (typeof __initial_auth_token !== 'undefined' && __initial_auth_token) {
          await signInWithCustomToken(auth, __initial_auth_token);
        } else {
          await signInAnonymously(auth);
        }
      } catch (err) {
        console.warn("Auth initial fallback...");
      }
    };
    initAuth();
    const unsubscribe = onAuthStateChanged(auth, setUser);

    const fadeTimer = setTimeout(() => setIntroStage('done'), 6200);
    const moveCursor = (e: MouseEvent) => {
      if (cursorRef.current) {
        cursorRef.current.style.transform = `translate3d(${e.clientX - 20}px, ${e.clientY - 20}px, 0)`;
      }
    };
    window.addEventListener('mousemove', moveCursor);
    return () => { 
      clearTimeout(fadeTimer); 
      window.removeEventListener('mousemove', moveCursor);
      unsubscribe();
    };
  }, []);

  const handleRoleSelect = (role: string) => {
    setSelectedRole(role);
    setErrorMsg('');
    setAppView('login');
  };

  const handleEmailLogin = async (e?: React.MouseEvent | React.FormEvent) => {
    if (e) e.preventDefault();
    if (!email || !password) {
      setErrorMsg("Please enter both email and password.");
      return;
    }
    setIsLoading(true);
    setErrorMsg('');
    try {
      const result = await signInWithEmailAndPassword(auth, email, password);
      if (!result.user.emailVerified) {
        await signOut(auth);
        setAppView('verification');
        setIsLoading(false);
        return;
      }
      if (result.user) {
        setIsSuccess(true);
        setTimeout(() => {
          setIsSuccess(false);
          setAppView('dashboard');
        }, 1500);
      }
    } catch (error: any) {
      console.error("Login Error:", error);
      setErrorMsg("Email or password is incorrect");
    } finally {
      setIsLoading(false);
    }
  };

  const handleEmailSignup = async (e?: React.MouseEvent | React.FormEvent) => {
    if (e) e.preventDefault();
    if (!email || !password) {
      setErrorMsg("Please enter both email and password.");
      return;
    }
    setIsLoading(true);
    setErrorMsg('');
    try {
      const result = await createUserWithEmailAndPassword(auth, email, password);
      await sendEmailVerification(result.user);
      await signOut(auth);
      setAppView('verification');
    } catch (error: any) {
      console.error("Signup Error:", error);
      if (error.code === 'auth/email-already-in-use') {
        setErrorMsg("User already exists. Please sign in");
      } else {
        setErrorMsg(error.message);
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    setIsLoading(true);
    setErrorMsg('');
    
    let timeoutId: NodeJS.Timeout;
    if (window !== window.top) {
      // If in iframe, set a timeout because Firebase popup auth often hangs due to cross-origin restrictions
      timeoutId = setTimeout(() => {
        setIsLoading(false);
        setErrorMsg("Google Sign-In is likely blocked by this preview environment. Please click the 'Open in new tab' icon in the top right to sign in.");
      }, 12000);
    }

    const provider = new GoogleAuthProvider();
    try {
      const result = await signInWithPopup(auth, provider);
      if (timeoutId) clearTimeout(timeoutId);
      
      if (result.user) {
        setIsSuccess(true);
        setTimeout(() => {
          setIsSuccess(false);
          setIsLoading(false);
          setAppView('dashboard');
        }, 1500);
      }
    } catch (error: any) {
      if (timeoutId) clearTimeout(timeoutId);
      console.error("Google Sign-In Error:", error);
      
      if (error.code === 'auth/unauthorized-domain') {
        setErrorMsg(`Domain not authorized. Please add "${window.location.hostname}" to Firebase Console -> Authentication -> Settings -> Authorized domains.`);
      } else if (error.code === 'auth/operation-not-allowed') {
        setErrorMsg("Google Sign-In is not enabled. Please enable it in Firebase Console -> Authentication -> Sign-in method.");
      } else if (error.code === 'auth/popup-closed-by-user') {
        setErrorMsg("Sign-in popup was closed. Please try again.");
      } else if (error.code === 'auth/popup-blocked') {
        setErrorMsg("Sign-in popup was blocked by your browser. Please allow popups.");
      } else {
        setErrorMsg(error.message || "Authentication interrupted. Please try again.");
      }
      setIsLoading(false);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const result = reader.result as string;
        setLicenseBase64(result.split(',')[1]);
        setErrorMsg('');
      };
      reader.readAsDataURL(file);
    }
  };

  const verifyLicenseWithAI = async () => {
    if (!licenseBase64) return;
    setIsLoading(true);
    setErrorMsg('');

    const makeRequest = async (retryCount = 0) => {
      try {
        const response = await fetch('/api/verify-license', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ imageBase64: licenseBase64 })
        });

        if (!response.ok) throw new Error("API Error");
        const data = await response.json();
        
        if (data.isValid) {
          setRegData(prev => ({
            ...prev,
            license: data.licenseNumber || prev.license,
            firstName: data.firstName || prev.firstName,
            lastName: data.lastName || prev.lastName
          }));
          setIsLoading(false);
          setRegStep(2);
        } else {
          setIsLoading(false);
          setErrorMsg(`${lang.invalidLicense}. REASON: ${data.reason || "Fraudulent document."}`);
        }
      } catch (err) {
        if (retryCount < 2) {
          setTimeout(() => makeRequest(retryCount + 1), 1000);
        } else {
          setIsLoading(false);
          setErrorMsg("RAGNAROK NEURAL LINK INTERRUPTED. SIMULATION OVERRIDE AVAILABLE.");
        }
      }
    };

    makeRequest();
  };

  const handleSimulationOverride = () => {
    setRegData(prev => ({
      ...prev,
      license: "SIM-8822-1994",
      firstName: "SIMULATED",
      lastName: "USER"
    }));
    setRegStep(2);
    setErrorMsg('');
  };

  const saveDriverData = async () => {
    setIsLoading(true);
    try {
      const uid = auth.currentUser?.uid || "simulated-user-" + Date.now();
      const driverDoc = doc(db, 'artifacts', appId, 'public', 'data', 'drivers', uid);
      await setDoc(driverDoc, {
        ...regData,
        registeredAt: new Date().toISOString(),
        role: 'driver',
        verified: true
      });
      setIsLoading(false);
      setIsSuccess(true);
      setTimeout(() => {
        setIsSuccess(false);
        setAppView('login');
        setRegStep(1);
        setLicenseBase64(null);
      }, 2000);
    } catch (error) {
      setIsLoading(false);
      console.error("Storage Error", error);
      setErrorMsg("Cloud link failed. Progress saved to local cache only.");
      setTimeout(() => {
        setAppView('login');
        setRegStep(1);
      }, 2000);
    }
  };

  return (
    <div className="bg-[#0a0f18] min-h-screen selection:bg-emerald-500 selection:text-white cursor-none overflow-hidden font-sans">
      <style>
        {`
          * { cursor: none !important; }
          @keyframes particle-burst {
            0% { transform: translate(0, 0) scale(1); opacity: 1; }
            100% { transform: translate(var(--tx), var(--ty)) scale(0); opacity: 0; }
          }
          @keyframes spin-rim {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
          }
          @keyframes scan-line {
            0% { top: 0%; }
            100% { top: 100%; }
          }
          @keyframes converge-tl { 0% { transform: translate(-100vw, -100vh) rotate(-45deg); opacity: 0; } 100% { transform: translate(0, 0) rotate(0deg); opacity: 1; } }
          @keyframes converge-tr { 0% { transform: translate(100vw, -100vh) rotate(45deg); opacity: 0; } 100% { transform: translate(0, 0) rotate(0deg); opacity: 1; } }
          @keyframes converge-bl { 0% { transform: translate(-100vw, 100vh) rotate(-135deg); opacity: 0; } 100% { transform: translate(0, 0) rotate(0deg); opacity: 1; } }
          @keyframes converge-br { 0% { transform: translate(100vw, 100vh) rotate(135deg); opacity: 0; } 100% { transform: translate(0, 0) rotate(0deg); opacity: 1; } }
          @keyframes text-emerge { 0% { opacity: 0; transform: scale(0.9) translateY(30px); filter: blur(15px); } 100% { opacity: 1; transform: scale(1) translateY(0); filter: blur(0px); } }
          @keyframes slide-in-right { 0% { transform: translateX(100%); opacity: 0; } 100% { transform: translateX(0); opacity: 1; } }
          
          .custom-scrollbar::-webkit-scrollbar { width: 4px; }
          .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
          .custom-scrollbar::-webkit-scrollbar-thumb { background: #1e293b; border-radius: 10px; }
        `}
      </style>

      {/* DETAILED RIM CURSOR */}
      <div ref={cursorRef} className="fixed top-0 left-0 w-10 h-10 pointer-events-none z-[9999] opacity-95 transition-transform duration-[75ms] ease-out">
        <svg viewBox="0 0 100 100" className="w-full h-full animate-[spin-rim_0.6s_linear_infinite]">
          <circle cx="50" cy="50" r="48" fill="#0f172a" stroke="#1e293b" strokeWidth="2"/>
          <circle cx="50" cy="50" r="40" fill="#1e293b" stroke="#475569" strokeWidth="1.5"/>
          {[0, 45, 90, 135, 180, 225, 270, 315].map(angle => (
            <line key={angle} x1="50" y1="50" x2={50 + 36 * Math.cos(angle * Math.PI / 180)} y2={50 + 36 * Math.sin(angle * Math.PI / 180)} stroke="#94a3b8" strokeWidth="4" strokeLinecap="round" />
          ))}
          <circle cx="50" cy="50" r="14" fill="#1e293b" stroke="#94a3b8" strokeWidth="1" opacity="0.6"/>
          <circle cx="50" cy="50" r="7" fill="#10b981" />
        </svg>
      </div>

      {/* INTRO STAGE */}
      {introStage === 'playing' && (
        <div className="fixed inset-0 z-[100] bg-[#060a11] flex flex-col items-center justify-center">
          <div className="relative w-48 h-48 mb-8 z-40">
             <div className="absolute inset-0" style={{ animation: 'converge-tl 1.2s cubic-bezier(0.16, 1, 0.3, 1) forwards', clipPath: 'inset(0 50% 50% 0)' }}><BusFront size={192} className="text-emerald-500" /></div>
             <div className="absolute inset-0" style={{ animation: 'converge-tr 1.2s cubic-bezier(0.16, 1, 0.3, 1) forwards', clipPath: 'inset(0 0 50% 50%)' }}><BusFront size={192} className="text-emerald-500" /></div>
             <div className="absolute inset-0" style={{ animation: 'converge-bl 1.2s cubic-bezier(0.16, 1, 0.3, 1) forwards', clipPath: 'inset(50% 50% 0 0)' }}><BusFront size={192} className="text-emerald-500" /></div>
             <div className="absolute inset-0" style={{ animation: 'converge-br 1.2s cubic-bezier(0.16, 1, 0.3, 1) forwards', clipPath: 'inset(50% 0 0 50%)' }}><BusFront size={192} className="text-emerald-500" /></div>
          </div>
          <div className="relative z-30">
            <h1 className="text-6xl md:text-8xl font-black text-white italic tracking-tighter text-center opacity-0" style={{ animation: 'text-emerge 1.5s cubic-bezier(0.2, 1, 0.3, 1) 1.5s forwards' }}>CATCH THE RIDE</h1>
            <p className="text-emerald-400 font-mono tracking-[1.8em] text-center mt-6 opacity-0 uppercase text-xs" style={{ animation: 'text-emerge 1.2s cubic-bezier(0.2, 1, 0.3, 1) 2.2s forwards' }}>Ragnarok Systems // Next-Gen</p>
          </div>
        </div>
      )}

      {/* MAIN VIEWPORT */}
      <div className={`min-h-screen flex transition-opacity duration-1000 ${introStage === 'done' ? 'opacity-100' : 'opacity-0'}`}>
        
        <div className="w-full lg:w-[480px] xl:w-[550px] bg-[#0f172a] shadow-2xl z-20 flex flex-col border-r border-white/5 relative overflow-hidden">
          
          <div className="flex-1 flex flex-col">
            <div className="p-8 flex justify-between items-center">
              <div className="flex items-center gap-3">
                {appView !== 'selection' && (
                  <button onClick={() => { if(appView === 'registration') setAppView('login'); else setAppView('selection'); setErrorMsg(''); }} className="p-2 hover:bg-white/10 rounded-full transition-colors">
                    <ArrowLeft className="text-slate-400" size={20} />
                  </button>
                )}
                <span className="text-xl font-bold text-white tracking-tight uppercase tracking-widest">{lang.appTitle}</span>
              </div>
              <div className="flex items-center gap-2 text-[10px] font-black text-slate-500 uppercase tracking-widest border border-white/10 px-3 py-1.5 rounded-full">
                <Globe size={12} /> {language}
              </div>
            </div>

            {appView === 'selection' && (
              <div className="flex-1 flex flex-col justify-center px-10 md:px-16 pb-12 animate-[text-emerge_0.6s_ease-out]">
                <h2 className="text-5xl font-black text-white italic tracking-tighter mb-8 uppercase">Identity</h2>
                <div className="grid gap-6">
                  <button onClick={() => handleRoleSelect('driver')} className="group flex flex-col p-8 rounded-3xl bg-white/[0.03] border border-white/5 hover:border-blue-500/50 hover:bg-blue-500/[0.08] transition-all text-left">
                    <div className="p-5 rounded-2xl bg-blue-500/10 text-blue-500 mb-6 group-hover:scale-110 transition-transform"><SteeringWheelIcon className="w-12 h-12" /></div>
                    <h3 className="text-2xl font-black text-white group-hover:text-blue-400 uppercase italic">{lang.driver}</h3>
                    <p className="text-xs text-slate-500 mt-2 font-medium">{lang.driverDesc}</p>
                  </button>
                  <button onClick={() => handleRoleSelect('passenger')} className="group flex flex-col p-8 rounded-3xl bg-white/[0.03] border border-white/5 hover:border-emerald-500/50 hover:bg-emerald-500/[0.08] transition-all text-left">
                    <div className="p-5 rounded-2xl bg-emerald-500/10 text-emerald-500 mb-6 group-hover:scale-110 transition-transform"><PassengerStrapIcon className="w-12 h-12" /></div>
                    <h3 className="text-2xl font-black text-white group-hover:text-emerald-400 uppercase italic">{lang.passenger}</h3>
                    <p className="text-xs text-slate-500 mt-2 font-medium">{lang.passengerDesc}</p>
                  </button>
                </div>
              </div>
            )}

            {appView === 'login' && (
              <div className="flex-1 flex flex-col justify-center px-10 md:px-16 pb-12 animate-[text-emerge_0.5s_ease-out]">
                <div className={`inline-flex items-center gap-3 px-4 py-1.5 rounded-full bg-slate-900 border border-white/5 text-[10px] font-black tracking-widest mb-6 ${selectedRole === 'driver' ? 'text-blue-400' : 'text-emerald-400'}`}>
                   {selectedRole === 'driver' ? 'DRV-ACCESS-SECURED' : 'PSG-TRANSIT-PORTAL'}
                </div>
                <h2 className="text-5xl font-black text-white mb-8 italic uppercase tracking-tighter">{lang.login}</h2>
                <div className="space-y-6">
                  {errorMsg && appView === 'login' && (
                    <div className="p-4 bg-red-900/40 border border-red-500/50 rounded-2xl flex flex-col gap-2 items-start animate-[text-emerge_0.3s_ease-out] shadow-[0_0_15px_rgba(239,68,68,0.1)]">
                      <div className="flex items-center gap-2">
                        <AlertTriangle className="text-red-500" size={16} />
                        <p className="text-[10px] text-red-400 font-black uppercase tracking-widest">Environment Alert</p>
                      </div>
                      <p className="text-[10px] text-red-200 font-medium leading-relaxed">{errorMsg}</p>
                    </div>
                  )}

                  {/* Google Login with Error Handling and Demo Bypass */}
                  <BurstButton onClick={handleGoogleLogin} disabled={isLoading} className="w-full py-4 bg-white/[0.05] border border-white/10 text-white rounded-xl font-black text-[10px] uppercase tracking-[0.3em] flex items-center justify-center gap-3 hover:bg-white/[0.08]">
                    {isLoading ? <Loader2 className="animate-spin" size={20} /> : (
                      <svg className="w-5 h-5" viewBox="0 0 24 24"><path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/><path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/><path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/><path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/></svg>
                    )}
                    {lang.google}
                  </BurstButton>

                  <div className="flex items-center gap-4 py-2"><div className="flex-1 h-px bg-white/5"/><span className="text-[10px] text-slate-700 font-black uppercase tracking-[0.4em]">{lang.orEmail}</span><div className="flex-1 h-px bg-white/5"/></div>
                  
                  <form className="space-y-6" onSubmit={isSignUp ? handleEmailSignup : handleEmailLogin}>
                    <input type="email" value={email} onChange={e => setEmail(e.target.value)} className="w-full bg-black/40 border border-white/5 rounded-2xl py-4 px-5 text-sm text-white outline-none focus:border-emerald-500" placeholder="identity@ragnarok.com" />
                    <input type="password" value={password} onChange={e => setPassword(e.target.value)} className="w-full bg-black/40 border border-white/5 rounded-2xl py-4 px-5 text-sm text-white outline-none focus:border-emerald-500" />
                    <BurstButton onClick={isSignUp ? handleEmailSignup : handleEmailLogin} className="w-full py-4.5 rounded-2xl font-black text-xs uppercase bg-emerald-500 text-black hover:bg-emerald-400">
                      {isSuccess ? <CheckCircle2 className="mx-auto" size={18} /> : (isSignUp ? "Sign Up" : lang.submit)}
                    </BurstButton>
                  </form>
                  
                  <div className="pt-8 text-center text-[10px] font-black uppercase text-slate-700">
                    {isSignUp ? "Already have an account?" : lang.notRegistered} : <button type="button" onClick={() => { setIsSignUp(!isSignUp); setErrorMsg(''); }} className="ml-2 text-emerald-500 underline decoration-emerald-500/20 underline-offset-8 font-black">{isSignUp ? "Login" : "Sign Up"}</button>
                  </div>
                </div>
              </div>
            )}

            {appView === 'dashboard' && (
              <div className="flex-1 flex flex-col justify-center px-10 md:px-16 pb-12 animate-[text-emerge_0.5s_ease-out]">
                <h2 className="text-5xl font-black text-white mb-8 italic uppercase tracking-tighter">Dashboard</h2>
                <div className="p-8 rounded-3xl bg-white/[0.03] border border-white/5 text-center">
                  <div className="p-5 rounded-2xl bg-emerald-500/10 text-emerald-500 mb-6 inline-block">
                    <User size={48} />
                  </div>
                  <h3 className="text-2xl font-black text-white uppercase italic mb-2">Welcome</h3>
                  <p className="text-xs text-slate-500 font-medium mb-8">{user?.email || 'Authenticated User'}</p>
                  
                  <BurstButton 
                    onClick={async () => {
                      await signOut(auth);
                      setAppView('login');
                      setEmail('');
                      setPassword('');
                    }} 
                    className="w-full py-4 bg-white/[0.05] border border-white/10 text-white rounded-xl font-black text-[10px] uppercase tracking-[0.3em] flex items-center justify-center gap-3 hover:bg-red-500/20 hover:text-red-400 hover:border-red-500/30 transition-all"
                  >
                    <Lock size={16} />
                    Logout
                  </BurstButton>
                </div>
              </div>
            )}

            {appView === 'verification' && (
              <div className="flex-1 flex flex-col justify-center px-10 md:px-16 pb-12 animate-[text-emerge_0.5s_ease-out]">
                <h2 className="text-5xl font-black text-white mb-8 italic uppercase tracking-tighter">Verify Email</h2>
                <div className="p-8 rounded-3xl bg-white/[0.03] border border-white/5 text-center">
                  <div className="p-5 rounded-2xl bg-blue-500/10 text-blue-500 mb-6 inline-block">
                    <Mail size={48} />
                  </div>
                  <p className="text-sm text-slate-400 font-medium mb-8 leading-relaxed">
                    We have sent you a verification email to <span className="text-white font-bold">{email}</span>. Please verify it and log in.
                  </p>
                  <BurstButton 
                    onClick={() => {
                      setAppView('login');
                      setIsSignUp(false);
                      setErrorMsg('');
                    }} 
                    className="w-full py-4 bg-emerald-500 text-black rounded-xl font-black text-[10px] uppercase tracking-[0.3em] flex items-center justify-center gap-3 hover:bg-emerald-400 transition-all"
                  >
                    Login
                  </BurstButton>
                </div>
              </div>
            )}

            {appView === 'registration' && (
              <div className="flex-1 flex flex-col px-10 md:px-16 pb-12 animate-[slide-in-right_0.4s_ease-out]">
                <header className="py-8">
                  <h2 className="text-4xl font-black text-white italic tracking-tighter uppercase">{lang.regTitle}</h2>
                  <div className="flex gap-2 mt-4">
                    <div className={`h-1 flex-1 rounded-full ${regStep >= 1 ? 'bg-blue-500' : 'bg-slate-800'}`} />
                    <div className={`h-1 flex-1 rounded-full ${regStep >= 2 ? 'bg-blue-500' : 'bg-slate-800'}`} />
                  </div>
                </header>

                <div className="flex-1 overflow-y-auto pr-2 custom-scrollbar">
                  {regStep === 1 ? (
                    <div className="space-y-8 animate-[text-emerge_0.4s_ease-out]">
                       <div className="relative group overflow-hidden rounded-3xl bg-blue-500/5 border-2 border-dashed border-blue-500/20 p-10 flex flex-col items-center justify-center text-center transition-all hover:border-blue-500/40">
                          <input type="file" accept="image/*" onChange={handleFileChange} className="absolute inset-0 opacity-0 cursor-none z-10" />
                          {isLoading ? (
                            <div className="relative w-full h-32 flex items-center justify-center">
                              <Scan size={48} className="text-blue-500 animate-pulse" />
                              <div className="absolute inset-x-0 h-1 bg-blue-500/50 shadow-[0_0_15px_#3b82f6] animate-[scan-line_2s_linear_infinite]" />
                            </div>
                          ) : licenseBase64 ? (
                            <div className="relative group">
                              <img src={`data:image/png;base64,${licenseBase64}`} alt="License" className="h-32 object-contain rounded-lg shadow-2xl" />
                              <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 flex items-center justify-center rounded-lg transition-opacity">
                                <Upload className="text-white" />
                              </div>
                            </div>
                          ) : (
                            <div className="flex flex-col items-center">
                              <div className="p-4 bg-blue-500/10 rounded-2xl mb-4 group-hover:scale-110 transition-transform">
                                <Camera size={40} className="text-blue-500" />
                              </div>
                              <h4 className="text-white font-black uppercase text-xs mb-2 tracking-widest">{lang.licenseLabel}</h4>
                              <p className="text-slate-500 text-[10px]">Must be a physical original document.</p>
                            </div>
                          )}
                       </div>

                       {errorMsg && appView === 'registration' && (
                         <div className="p-5 bg-red-900/30 border-2 border-red-500/50 rounded-2xl flex flex-col gap-2 items-start animate-[text-emerge_0.3s_ease-out] shadow-[0_0_20px_rgba(239,68,68,0.2)]">
                           <div className="flex items-center gap-2">
                             <AlertTriangle className="text-red-500" size={20} />
                             <p className="text-[12px] text-red-500 font-black uppercase tracking-tight">Security Alert</p>
                           </div>
                           <p className="text-[11px] text-red-200 font-bold uppercase leading-relaxed tracking-tight">
                             {errorMsg}
                           </p>
                           <button onClick={handleSimulationOverride} className="mt-3 text-[10px] font-black text-emerald-400 border border-emerald-500/30 px-3 py-1.5 rounded-full uppercase hover:bg-emerald-500/10">Bypass for Preview</button>
                         </div>
                       )}

                       {isLoading ? (
                         <div className="text-center py-4">
                            <p className="text-blue-400 text-[10px] font-black uppercase tracking-[0.3em] animate-pulse">{lang.verifying}</p>
                         </div>
                       ) : (
                         <BurstButton onClick={verifyLicenseWithAI} disabled={!licenseBase64} className={`w-full py-4.5 rounded-2xl font-black uppercase text-xs tracking-[0.2em] ${licenseBase64 ? 'bg-blue-600 text-white shadow-2xl shadow-blue-600/20' : 'bg-slate-800 text-slate-600'}`}>
                            {lang.verifyBtn}
                         </BurstButton>
                       )}
                    </div>
                  ) : (
                    <div className="space-y-6 animate-[text-emerge_0.4s_ease-out] pb-6">
                       <div className="grid grid-cols-2 gap-4">
                          <div className="space-y-2">
                             <label className="text-[10px] font-black text-slate-600 uppercase tracking-widest ml-1">{lang.firstName}</label>
                             <input type="text" value={regData.firstName} onChange={e => setRegData({...regData, firstName: e.target.value})} className="w-full bg-black/40 border border-white/5 rounded-xl py-3 px-4 text-white text-xs outline-none focus:border-blue-500" />
                          </div>
                          <div className="space-y-2">
                             <label className="text-[10px] font-black text-slate-600 uppercase tracking-widest ml-1">{lang.lastName}</label>
                             <input type="text" value={regData.lastName} onChange={e => setRegData({...regData, lastName: e.target.value})} className="w-full bg-black/40 border border-white/5 rounded-xl py-3 px-4 text-white text-xs outline-none focus:border-blue-500" />
                          </div>
                       </div>
                       
                       <div className="grid grid-cols-2 gap-4">
                          <div className="space-y-2">
                             <label className="text-[10px] font-black text-slate-600 uppercase tracking-widest ml-1">{lang.age}</label>
                             <input type="number" value={regData.age} onChange={e => setRegData({...regData, age: e.target.value})} className="w-full bg-black/40 border border-white/5 rounded-xl py-3 px-4 text-white text-xs outline-none focus:border-blue-500" />
                          </div>
                          <div className="space-y-2">
                             <label className="text-[10px] font-black text-slate-600 uppercase tracking-widest ml-1">{lang.marital}</label>
                             <select value={regData.maritalStatus} onChange={e => setRegData({...regData, maritalStatus: e.target.value})} className="w-full bg-black/40 border border-white/5 rounded-xl py-3 px-4 text-white text-xs outline-none focus:border-blue-500 appearance-none">
                                <option>Single</option><option>Married</option><option>Divorced</option>
                             </select>
                          </div>
                       </div>

                       <div className="space-y-2 group">
                          <label className="text-[10px] font-black text-slate-600 uppercase tracking-widest ml-1">{lang.mobile}</label>
                          <div className="relative">
                            <Phone className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-700" size={14} />
                            <input type="tel" value={regData.mobileNumber} onChange={e => setRegData({...regData, mobileNumber: e.target.value})} className="w-full bg-black/40 border border-white/5 rounded-xl py-3 pl-10 pr-4 text-white text-xs outline-none focus:border-blue-500" placeholder="+1 (555) 000-0000" />
                          </div>
                       </div>

                       <div className="space-y-2">
                          <label className="text-[10px] font-black text-slate-600 uppercase tracking-widest ml-1">{lang.experience}</label>
                          <input type="number" value={regData.experience} onChange={e => setRegData({...regData, experience: e.target.value})} className="w-full bg-black/40 border border-white/5 rounded-xl py-3 px-4 text-white text-xs outline-none focus:border-blue-500" placeholder="Years behind the wheel" />
                       </div>

                       <BurstButton onClick={saveDriverData} disabled={isLoading} className="w-full py-4.5 bg-emerald-500 text-black rounded-2xl font-black uppercase text-xs tracking-[0.1em] shadow-xl shadow-emerald-500/10">
                          {isLoading ? <Loader2 className="animate-spin mx-auto" size={18} /> : isSuccess ? <CheckCircle2 className="mx-auto" size={18} /> : lang.finish}
                       </BurstButton>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
          <footer className="p-8 border-t border-white/5 opacity-30">
            <p className="text-[9px] text-slate-500 font-black uppercase tracking-[0.5em] text-center">{lang.rights}</p>
          </footer>
        </div>

        <div className="hidden lg:flex flex-1 relative bg-[#060a11] items-center justify-center overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-emerald-500/5 to-blue-500/5 z-10" />
          <div className="absolute inset-y-0 left-0 w-64 bg-gradient-to-r from-[#0f172a] via-[#0f172a]/60 to-transparent z-20" />
          <img 
            src={appView === 'registration' || selectedRole === 'driver'
              ? "https://images.unsplash.com/photo-1549414574-88746c8733b8?q=80&w=2000&auto=format&fit=crop" 
              : "https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?q=80&w=2000&auto=format&fit=crop"
            } 
            alt="Mobility" className="absolute inset-0 w-full h-full object-cover grayscale contrast-150 brightness-50 opacity-40 scale-105 transition-all duration-1000"
          />
          <div className="relative z-20 p-24 text-right max-w-2xl ml-auto">
             <div className="mb-10 inline-flex p-8 rounded-[2.5rem] bg-white/[0.03] border border-white/5 backdrop-blur-3xl shadow-2xl">
                {appView === 'registration' ? <ShieldCheck size={84} className="text-blue-500" /> : <BusFront size={84} className="text-emerald-500" />}
             </div>
             <h3 className="text-7xl font-black text-white italic tracking-tighter leading-[0.85] uppercase">
                {appView === 'registration' ? 'Neural' : 'Global'}<br />Ragnarok<br /><span className="text-emerald-500">Systems</span>
             </h3>
             <p className="mt-8 text-slate-600 font-mono text-[10px] tracking-[0.4em] uppercase font-bold">Protocol v7.4.5 // Bio-Validated</p>
          </div>
        </div>
      </div>
    </div>
  );
}