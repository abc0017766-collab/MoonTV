/* eslint-disable @typescript-eslint/no-explicit-any */

'use client';

import { Suspense, useEffect, useRef, useState } from 'react';

import { useSite } from '@/components/SiteProvider';

function LoginPageClient() {
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [shouldAskUsername, setShouldAskUsername] = useState(false);
  const [enableRegister, setEnableRegister] = useState(false);
  const passwordRef = useRef<HTMLInputElement>(null);
  const usernameRef = useRef<HTMLInputElement>(null);
  const { siteName } = useSite();

  useEffect(function () {
    if (typeof window !== 'undefined') {
      var cfg = (window as any).RUNTIME_CONFIG;
      var storageType = cfg ? cfg.STORAGE_TYPE : '';
      setShouldAskUsername(Boolean(storageType && storageType !== 'localstorage'));
      setEnableRegister(Boolean(cfg && cfg.ENABLE_REGISTER));
    }
  }, []);

  function getRedirectTarget() {
    if (typeof window === 'undefined' || !window.location.search) {
      return '/';
    }
    var match = window.location.search.match(/[?&]redirect=([^&]+)/);
    if (!match || !match[1]) {
      return '/';
    }
    try {
      var decoded = decodeURIComponent(match[1].replace(/\+/g, ' '));
      return decoded.charAt(0) === '/' ? decoded : '/';
    } catch (_) {
      return '/';
    }
  }

  function readValues() {
    var pwdEl =
      passwordRef.current ||
      (document.getElementById('password') as HTMLInputElement | null);
    var userEl =
      usernameRef.current ||
      (document.getElementById('username') as HTMLInputElement | null);
    return {
      finalPassword: (pwdEl && pwdEl.value ? pwdEl.value : '').trim(),
      finalUsername: (userEl && userEl.value ? userEl.value : '').trim(),
    };
  }

  function sendAuthRequest(url: string, payload: Record<string, string>) {
    setLoading(true);
    var xhr = new XMLHttpRequest();
    xhr.open('POST', url, true);
    xhr.setRequestHeader('Content-Type', 'application/json');
    xhr.withCredentials = true;
    xhr.onreadystatechange = function () {
      if (xhr.readyState !== 4) return;
      setLoading(false);
      if (xhr.status >= 200 && xhr.status < 300) {
        window.location.replace(getRedirectTarget());
      } else if (xhr.status === 401) {
        setError('密码错误 (401)');
      } else {
        setError('请求失败 HTTP ' + xhr.status + ': ' + (xhr.responseText || ''));
      }
    };
    xhr.onerror = function () {
      setLoading(false);
      setError('网络请求失败');
    };
    xhr.send(JSON.stringify(payload));
  }

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (loading) return;
    setError(null);

    var values = readValues();
    if (!values.finalPassword) {
      setError('请输入访问密码');
      return;
    }
    if (shouldAskUsername && !values.finalUsername) {
      setError('请输入用户名');
      return;
    }

    var payload: Record<string, string> = { password: values.finalPassword };
    if (shouldAskUsername) {
      payload.username = values.finalUsername;
    }
    sendAuthRequest('/api/login', payload);
  }

  function handleRegister() {
    if (loading) return;
    setError(null);

    var values = readValues();
    if (!values.finalPassword || !values.finalUsername) {
      setError('请输入用户名和密码');
      return;
    }

    sendAuthRequest('/api/register', {
      username: values.finalUsername,
      password: values.finalPassword,
    });
  }

  return (
    <div
      style={{
        minHeight: '100vh',
        padding: '48px 16px',
        background: '#111111',
        color: '#ffffff',
        textAlign: 'center',
      }}
    >
      <h1 style={{ fontSize: '28px', color: '#22c55e', marginBottom: '24px' }}>
        {siteName || 'MoonTV'}
      </h1>
      <form
        onSubmit={handleSubmit}
        style={{
          maxWidth: '360px',
          margin: '0 auto',
          background: '#1e1e1e',
          padding: '24px',
          borderRadius: '12px',
        }}
      >
        {shouldAskUsername ? (
          <div style={{ marginBottom: '16px' }}>
            <label htmlFor='username' style={{ display: 'none' }}>
              用户名
            </label>
            <input
              ref={usernameRef}
              id='username'
              name='username'
              type='text'
              autoComplete='username'
              placeholder='输入用户名'
              style={{
                width: '100%',
                padding: '12px',
                fontSize: '18px',
                color: '#000000',
                background: '#ffffff',
                border: '0',
                borderRadius: '6px',
                boxSizing: 'border-box',
              }}
            />
          </div>
        ) : null}

        <div style={{ marginBottom: '16px' }}>
          <label htmlFor='password' style={{ display: 'none' }}>
            密码
          </label>
          <input
            ref={passwordRef}
            id='password'
            name='password'
            type='password'
            autoComplete='current-password'
            placeholder='输入访问密码'
            style={{
              width: '100%',
              padding: '12px',
              fontSize: '18px',
              color: '#000000',
              background: '#ffffff',
              border: '0',
              borderRadius: '6px',
              boxSizing: 'border-box',
            }}
          />
        </div>

        {error ? (
          <p style={{ color: '#f87171', fontSize: '15px', marginBottom: '12px' }}>
            {error}
          </p>
        ) : null}

        {shouldAskUsername && enableRegister ? (
          <div>
            <button
              type='button'
              onClick={handleRegister}
              style={{
                width: '48%',
                marginRight: '4%',
                padding: '12px',
                fontSize: '18px',
                fontWeight: 'bold',
                color: '#ffffff',
                background: '#2563eb',
                border: '0',
                borderRadius: '6px',
                cursor: 'pointer',
              }}
            >
              {loading ? '注册中...' : '注册'}
            </button>
            <button
              type='submit'
              style={{
                width: '48%',
                padding: '12px',
                fontSize: '18px',
                fontWeight: 'bold',
                color: '#ffffff',
                background: '#16a34a',
                border: '0',
                borderRadius: '6px',
                cursor: 'pointer',
              }}
            >
              {loading ? '登录中...' : '登录'}
            </button>
          </div>
        ) : (
          <button
            type='submit'
            style={{
              width: '100%',
              padding: '12px',
              fontSize: '18px',
              fontWeight: 'bold',
              color: '#ffffff',
              background: '#16a34a',
              border: '0',
              borderRadius: '6px',
              cursor: 'pointer',
            }}
          >
            {loading ? '登录中...' : '登录'}
          </button>
        )}
      </form>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense>
      <LoginPageClient />
    </Suspense>
  );
}
