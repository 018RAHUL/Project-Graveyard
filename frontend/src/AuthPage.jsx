import { useState } from 'react'
import './AuthPage.css'
import { supabase } from './lib/supabase'

function GraveyardMark() {
  return <span className="auth-brand-mark" aria-hidden="true"><i/><i/><i/><i/></span>
}

export default function AuthPage({ initialMode = 'sign-in', onBack, onAuthenticated }) {
  const [mode, setMode] = useState(initialMode)
  const [notice, setNotice] = useState('')
  const isSignUp = mode === 'sign-up'

  async function handleSubmit(event) {
    event.preventDefault()
    if (!supabase) { setNotice('Authentication is not configured. Add the public Supabase URL and anon key to frontend/.env.'); return }
    const form = new FormData(event.currentTarget)
    const email = form.get('email'), password = form.get('password')
    setNotice('Please wait…')
    try {
      const result = isSignUp ? await supabase.auth.signUp({ email, password, options: { data: { full_name: form.get('name') } } }) : await supabase.auth.signInWithPassword({ email, password })
      if (result.error) throw result.error
      if (result.data.session) onAuthenticated?.(result.data.session)
      else setNotice('Check your email to confirm your account, then sign in.')
    } catch (error) { setNotice(error.message || 'Authentication failed.') }
  }
  async function signInWithGitHub() {
    if (!supabase) { setNotice('Configure Supabase first.'); return }
    const { error } = await supabase.auth.signInWithOAuth({ provider: 'github', options: { redirectTo: window.location.origin } })
    if (error) setNotice(error.message)
  }

  function changeMode(nextMode) {
    setMode(nextMode)
    setNotice('')
  }

  return (
    <main className="auth-screen">
      <section className="auth-story" aria-label="Project Graveyard introduction">
        <div className="auth-moon" aria-hidden="true" />
        <div className="auth-haze auth-haze-one" aria-hidden="true" />
        <div className="auth-haze auth-haze-two" aria-hidden="true" />
        <div className="auth-graves" aria-hidden="true"><i/><i/><i/><i/><i/><i/><i/></div>
        <div className="auth-story-content">
          <a className="auth-brand" href="#home" onClick={event => { event.preventDefault(); onBack() }}><GraveyardMark/><span>graveyard<span>.</span></span></a>
          <div className="auth-manifesto">
            <span className="auth-kicker"><i/> A PLACE FOR SECOND CHANCES</span>
            <h1>Good ideas<br/>deserve <em>another life.</em></h1>
            <p>Keep your unfinished work somewhere safe. Come back when the time is right.</p>
          </div>
          <div className="auth-story-foot"><span className="auth-foot-line"/><span>YOUR WORK ISN&apos;T LOST. IT&apos;S WAITING.</span></div>
        </div>
      </section>

      <section className="auth-form-side">
        <button className="auth-back" type="button" onClick={onBack}><span aria-hidden="true">←</span> Back to preview</button>
        <div className="auth-card-wrap">
          <div className="auth-mobile-brand"><GraveyardMark/><span>graveyard<span>.</span></span></div>
          <div className="auth-heading">
            <span className="auth-kicker">{isSignUp ? 'START YOUR ARCHIVE' : 'WELCOME BACK'}</span>
            <h2>{isSignUp ? 'Make room for a comeback.' : 'Pick up where you left off.'}</h2>
            <p>{isSignUp ? 'Create an account to keep your next idea close.' : 'Your old ideas are right where you left them.'}</p>
          </div>

          <form className="auth-form" onSubmit={handleSubmit}>
            {isSignUp && <label className="auth-field">Your name<input type="text" name="name" autoComplete="name" placeholder="What should we call you?" required maxLength={80}/></label>}
            <label className="auth-field">Email address<input type="email" name="email" autoComplete="email" placeholder="you@example.com" required/></label>
            <label className="auth-field">Password<input type="password" name="password" autoComplete={isSignUp ? 'new-password' : 'current-password'} placeholder={isSignUp ? 'At least 8 characters' : 'Enter your password'} minLength={8} required/></label>
            {isSignUp ? <label className="auth-consent"><input type="checkbox" required/><span>I agree to keep my archived projects safe and sound.</span></label> : <div className="auth-options"><label className="auth-consent"><input type="checkbox"/><span>Remember me</span></label><span className="auth-preview-tag">PREVIEW MODE</span></div>}
            <button className="auth-submit" type="submit">{isSignUp ? 'Create my account' : 'Sign in'}<span aria-hidden="true">↗</span></button>
            <button className="auth-submit" type="button" onClick={signInWithGitHub}>Continue with GitHub <span aria-hidden="true">↗</span></button>
            {notice && <p className="auth-notice" role="status">{notice}</p>}
          </form>

          <div className="auth-switch">
            {isSignUp ? 'Already have an account?' : 'New to the graveyard?'}{' '}
            <button type="button" onClick={() => changeMode(isSignUp ? 'sign-in' : 'sign-up')}>{isSignUp ? 'Sign in' : 'Create an account'}</button>
          </div>
          <p className="auth-legal">By continuing, you agree to our <a href="#terms" onClick={event => event.preventDefault()}>Terms</a> and <a href="#privacy" onClick={event => event.preventDefault()}>Privacy Policy</a>.</p>
        </div>
        <div className="auth-bottom-note"><span className="auth-lock" aria-hidden="true">◇</span> Your ideas deserve a safe place to rest.</div>
      </section>
    </main>
  )
}
