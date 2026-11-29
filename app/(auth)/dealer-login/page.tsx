'use client';

import React, { useState, Suspense, useEffect } from 'react';
import { useRouter, useSearchParams } from "next/navigation";
import { createClient } from "@/utils/supabase/client"; 
import Link from "next/link";
import Navbar from "@/components/navbar";
import { Eye, EyeOff } from "lucide-react";

// Prevent static generation - this page requires authentication
export const dynamic = 'force-dynamic';

const DealerLoginContent = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  
  // Show a success message if they just registered
  const justRegistered = searchParams.get('registered') === 'true';
  const isRecoveryParam = searchParams.get('recovery') === 'true';

  const [view, setView] = useState<'login' | 'forgot' | 'reset'>('login');
  const [resetEmailSent, setResetEmailSent] = useState(false);
  const [newPassword, setNewPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [debugMsg, setDebugMsg] = useState("");
  const [formData, setFormData] = useState({
    identifier: '',
    password: '',
  });

  const supabase = createClient();

  // Check if we are returning from a password recovery link
  useEffect(() => {
    // From auth callback (PKCE) or token_hash flow
    if (isRecoveryParam) {
      setView('reset');
      return;
    }
    // Implicit flow: Supabase sends recovery links with hash
    if (window.location.hash && (window.location.hash.includes('type=recovery') || window.location.hash.includes('access_token='))) {
      setView('reset');
    }
  }, [isRecoveryParam]);

  const handleForgotPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg("");
    
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(formData.identifier, {
        redirectTo: `${window.location.origin}/auth/callback?next=/dealer-login`,
      });

      if (error) {
        setErrorMsg(error.message);
      } else {
        setResetEmailSent(true);
        setDebugMsg("Reset link sent!");
      }
    } catch (err: any) {
      setErrorMsg(err.message || "An error occurred");
    } finally {
      setLoading(false);
    }
  };

  const handleUpdatePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg("");

    try {
      const { error } = await supabase.auth.updateUser({
        password: newPassword
      });

      if (error) {
        setErrorMsg(error.message);
      } else {
        setDebugMsg("Password updated successfully! You can now log in.");
        setView('login');
        setNewPassword("");
      }
    } catch (err: any) {
      setErrorMsg(err.message || "An error occurred");
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg("");
    setDebugMsg("Starting login...");
    
    try {
      // 1. Log the user in (username or email resolved server-side)
      setDebugMsg("Authenticating...");
      const loginResponse = await fetch('/api/dealer/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          identifier: formData.identifier,
          password: formData.password,
        }),
      });

      if (!loginResponse.ok) {
        setErrorMsg("Invalid username or password");
        setDebugMsg("");
        setLoading(false);
        return;
      }

      const { data: { user: authUser }, error: authError } = await supabase.auth.getUser();

      if (authError || !authUser) {
        setErrorMsg("Invalid username or password");
        setDebugMsg("");
        setLoading(false);
        return;
      }

      const authData = { user: authUser };

      setDebugMsg("Auth successful, checking session...");

      // 2. Wait for session to be established and refresh it
      await new Promise(resolve => setTimeout(resolve, 100));
      const { data: { session }, error: sessionError } = await supabase.auth.getSession();
      
      if (sessionError) {
        setErrorMsg("Session error: " + sessionError.message);
        setDebugMsg("");
        setLoading(false);
        return;
      }
      
      if (!session) {
        setErrorMsg("Session not established. Please try again.");
        setDebugMsg("");
        setLoading(false);
        return;
      }

      setDebugMsg("Session OK, checking access...");

      // 3. Check admin_users first (Platform Admin)
      const { data: adminUser } = await supabase
        .from('admin_users')
        .select('id')
        .eq('id', authData.user.id)
        .single();

      if (adminUser) {
        setDebugMsg("Platform Admin detected, redirecting...");
        window.location.href = "/admin/dashboard";
        return;
      }

      // 4. Check profiles (Dealer)
      const { data: profile, error: profileError } = await supabase
        .from('profiles')
        .select('status, is_primary, can_order')
        .eq('id', authData.user.id)
        .single();

      if (profileError || !profile) {
        await supabase.auth.signOut();
        setErrorMsg("Access denied. This account is not authorized.");
        setDebugMsg("");
        setLoading(false);
        return;
      }

      setDebugMsg("Dealer profile found: " + profile.status + ", redirecting...");

      // 5. Route dealers based on Status
      if (profile.status === 'PENDING') {
        window.location.href = "/dealer/education";
      } else if (profile.status === 'ACTIVE') {
        if (profile.is_primary || profile.can_order) {
          window.location.href = "/dealer/ordering";
        } else {
          window.location.href = "/dealer/dashboard";
        }
      } else {
        setErrorMsg("Your account status is: " + profile.status);
        setDebugMsg("");
        setLoading(false);
      }
    } catch (error: any) {
      console.error("Login error:", error);
      setErrorMsg("Error: " + (error.message || "Unknown error"));
      setDebugMsg("");
      setLoading(false);
    }
  };

  return (
    <>
    <Navbar />
    <div style={{ maxWidth: '450px', margin: '60px auto', padding: '20px', fontFamily: 'sans-serif' }}>
      
      <div style={{ textAlign: 'center', marginBottom: '30px' }}>
        <h1 style={{ fontSize: '26px', fontWeight: 'bold' }}>
          {view === 'login' && "Dealer Login"}
          {view === 'forgot' && "Reset Password"}
          {view === 'reset' && "Enter New Password"}
        </h1>
        <p style={{ color: '#666' }}>
          {view === 'login' && "Access your portal"}
          {view === 'forgot' && "We'll send you a recovery link"}
          {view === 'reset' && "Choose a new password for your account"}
        </p>
      </div>

      {/* Success Message from Registration */}
      {justRegistered && view === 'login' && (
        <div style={{ background: '#ecfdf5', color: '#047857', padding: '15px', borderRadius: '6px', marginBottom: '20px', border: '1px solid #a7f3d0' }}>
          ✅ Application received! Please log in to continue.
        </div>
      )}

      {/* Debug Message */}
      {debugMsg && (
        <div style={{ background: '#eff6ff', color: '#1e40af', padding: '15px', borderRadius: '6px', marginBottom: '20px', border: '1px solid #93c5fd' }}>
          🔄 {debugMsg}
        </div>
      )}

      {/* Error Message */}
      {errorMsg && (
        <div style={{ background: '#fef2f2', color: '#b91c1c', padding: '15px', borderRadius: '6px', marginBottom: '20px', border: '1px solid #fecaca' }}>
          {errorMsg}
        </div>
      )}

      {view === 'login' && (
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
          <div>
            <label style={{ display: 'block', marginBottom: '5px', fontWeight: '500' }}>Username or email</label>
            <input 
              type="text"
              name="username"
              autoComplete="username"
              value={formData.identifier}
              onChange={(e) => setFormData({...formData, identifier: e.target.value})} 
              required 
              style={{ width: '100%', padding: '12px', border: '1px solid #ccc', borderRadius: '4px', boxSizing: 'border-box' }}
            />
          </div>

          <div>
            <label style={{ display: 'block', marginBottom: '5px', fontWeight: '500' }}>Password</label>
            <div style={{ position: 'relative', width: '100%' }}>
              <input 
                type={showPassword ? "text" : "password"} 
                value={formData.password}
                onChange={(e) => setFormData({...formData, password: e.target.value})} 
                required 
                style={{ width: '100%', padding: '12px', paddingRight: '45px', border: '1px solid #ccc', borderRadius: '4px', boxSizing: 'border-box' }}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                style={{
                  position: 'absolute',
                  right: '10px',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  background: 'none',
                  border: 'none',
                  cursor: 'pointer',
                  color: '#666',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  padding: '0',
                  height: '100%'
                }}
              >
                {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
              </button>
            </div>
          </div>

          <button 
            type="submit" 
            disabled={loading}
            style={{ 
              marginTop: '10px',
              padding: '14px', 
              background: '#000', 
              color: '#fff', 
              border: 'none', 
              borderRadius: '4px',
              cursor: 'pointer',
              fontWeight: 'bold',
              fontSize: '16px',
              opacity: loading ? 0.7 : 1
            }}
          >
            {loading ? "Signing In..." : "Log In"}
          </button>

          <div style={{ textAlign: 'center', marginTop: '10px', fontSize: '14px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
            <button 
              type="button"
              onClick={() => setView('forgot')}
              style={{ background: 'none', border: 'none', color: '#666', textDecoration: 'underline', cursor: 'pointer' }}
            >
              Forgot password?
            </button>
            <Link href="/dealer-register" style={{ color: '#666', textDecoration: 'underline' }}>
              Need an account? Apply here.
            </Link>
          </div>
        </form>
      )}

      {view === 'forgot' && (
        <form onSubmit={handleForgotPassword} style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
          {resetEmailSent ? (
            <div style={{ textAlign: 'center' }}>
              <p style={{ marginBottom: '20px' }}>Check your email for the password reset link.</p>
              <button 
                type="button" 
                onClick={() => {
                  setView('login');
                  setResetEmailSent(false);
                  setDebugMsg("");
                }} 
                style={{ background: 'none', border: 'none', color: '#666', textDecoration: 'underline', cursor: 'pointer' }}
              >
                Back to Login
              </button>
            </div>
          ) : (
            <>
              <div>
                <label style={{ display: 'block', marginBottom: '5px', fontWeight: '500' }}>Email Address</label>
                <input 
                  type="email"
                  autoComplete="email"
                  value={formData.identifier}
                  onChange={(e) => setFormData({...formData, identifier: e.target.value})} 
                  required 
                  style={{ width: '100%', padding: '12px', border: '1px solid #ccc', borderRadius: '4px' }}
                />
              </div>
              <button 
                type="submit" 
                disabled={loading} 
                style={{ 
                  marginTop: '10px',
                  padding: '14px', 
                  background: '#000', 
                  color: '#fff', 
                  border: 'none', 
                  borderRadius: '4px',
                  cursor: 'pointer',
                  fontWeight: 'bold',
                  fontSize: '16px',
                  opacity: loading ? 0.7 : 1
                }}
              >
                {loading ? "Sending..." : "Send Reset Link"}
              </button>
              <button 
                type="button" 
                onClick={() => setView('login')} 
                style={{ background: 'none', border: 'none', color: '#666', textDecoration: 'underline', cursor: 'pointer', marginTop: '10px' }}
              >
                Cancel
              </button>
            </>
          )}
        </form>
      )}

      {view === 'reset' && (
        <form onSubmit={handleUpdatePassword} style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
          <div>
            <label style={{ display: 'block', marginBottom: '5px', fontWeight: '500' }}>New Password</label>
            <div style={{ position: 'relative', width: '100%' }}>
              <input 
                type={showNewPassword ? "text" : "password"} 
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)} 
                required 
                minLength={6}
                style={{ width: '100%', padding: '12px', paddingRight: '45px', border: '1px solid #ccc', borderRadius: '4px', boxSizing: 'border-box' }}
              />
              <button
                type="button"
                onClick={() => setShowNewPassword(!showNewPassword)}
                style={{
                  position: 'absolute',
                  right: '10px',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  background: 'none',
                  border: 'none',
                  cursor: 'pointer',
                  color: '#666',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  padding: '0',
                  height: '100%'
                }}
              >
                {showNewPassword ? <EyeOff size={20} /> : <Eye size={20} />}
              </button>
            </div>
          </div>
          <button 
            type="submit" 
            disabled={loading} 
            style={{ 
              marginTop: '10px',
              padding: '14px', 
              background: '#000', 
              color: '#fff', 
              border: 'none', 
              borderRadius: '4px',
              cursor: 'pointer',
              fontWeight: 'bold',
              fontSize: '16px',
              opacity: loading ? 0.7 : 1
            }}
          >
            {loading ? "Updating..." : "Update Password"}
          </button>
        </form>
      )}
    </div>
    </>
  );
};

const DealerLogin = () => {
  return (
    <Suspense fallback={
      <div style={{ maxWidth: '450px', margin: '60px auto', padding: '20px', fontFamily: 'sans-serif', textAlign: 'center' }}>
        <p>Loading...</p>
      </div>
    }>
      <DealerLoginContent />
    </Suspense>
  );
};

export default DealerLogin;