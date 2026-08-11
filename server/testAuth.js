async function testAuthFlow() {
  const baseUrl = 'http://localhost:5001/api';
  
  try {
    console.log('1. Logging in...');
    let res = await fetch(`${baseUrl}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'admin@nexacrm.local', password: 'Admin@12345' }),
    });
    
    let data = await res.json();
    console.log('Login success:', data.success);
    
    let cookies = res.headers.get('set-cookie');
    console.log('Cookies received:', cookies);
    
    // Parse cookies string into a header-friendly format
    const cookieHeader = cookies.split(',').map(c => c.split(';')[0]).join('; ');

    console.log('\n2. Fetching /auth/me...');
    res = await fetch(`${baseUrl}/auth/me`, {
      headers: { Cookie: cookieHeader }
    });
    data = await res.json();
    console.log('Me success:', data.success);
    console.log('User Role:', data.data?.role);

    console.log('\n3. Refreshing token...');
    res = await fetch(`${baseUrl}/auth/refresh`, {
      method: 'POST',
      headers: { Cookie: cookieHeader }
    });
    data = await res.json();
    console.log('Refresh success:', data.success);
    
    cookies = res.headers.get('set-cookie');
    console.log('New Cookies received:', cookies);
    const newCookieHeader = cookies.split(',').map(c => c.split(';')[0]).join('; ');

    console.log('\n4. Fetching /auth/me with new token...');
    res = await fetch(`${baseUrl}/auth/me`, {
      headers: { Cookie: newCookieHeader }
    });
    data = await res.json();
    console.log('Me success:', data.success);
    
    console.log('\n5. Logging out...');
    res = await fetch(`${baseUrl}/auth/logout`, {
      method: 'POST',
      headers: { Cookie: newCookieHeader }
    });
    data = await res.json();
    console.log('Logout success:', data.success);
    
    console.log('\n6. Fetching /auth/me after logout (Expect 401)...');
    res = await fetch(`${baseUrl}/auth/me`, {
      headers: { Cookie: newCookieHeader }
    });
    console.log('Status code:', res.status);
    data = await res.json();
    console.log('Response:', data.message);
    
  } catch (err) {
    console.error('Error during test flow:', err);
  }
}

testAuthFlow();
