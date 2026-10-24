// Code that customers copy and paste (Flutter / Dart). Each block is a string.

export const pubCode = `flutter pub add flutter_web_auth_2 http crypto
`;

export const manifestCode = `<!-- android/app/src/main/AndroidManifest.xml -->
<manifest xmlns:android="http://schemas.android.com/apk/res/android">

    <!-- 1. Add this line just inside <manifest> (release builds need it to reach IDLink) -->
    <uses-permission android:name="android.permission.INTERNET" />

    <application>
        <!-- Keep your existing <application> attributes and your MainActivity as they are -->

        <!-- 2. Add this activity just inside <application> -->
        <activity
            android:name="com.linusu.flutter_web_auth_2.CallbackActivity"
            android:exported="true">
            <intent-filter android:label="flutter_web_auth_2">
                <action android:name="android.intent.action.VIEW" />
                <category android:name="android.intent.category.DEFAULT" />
                <category android:name="android.intent.category.BROWSABLE" />
                <!-- Same value as callbackScheme in idlink.dart -->
                <data android:scheme="com.example.myapp" />
            </intent-filter>
        </activity>
    </application>
</manifest>
`;

export const idlinkCode = `// lib/idlink.dart
import 'dart:convert';
import 'dart:math';

import 'package:crypto/crypto.dart';
import 'package:flutter/services.dart' show PlatformException;
import 'package:flutter_web_auth_2/flutter_web_auth_2.dart';
import 'package:http/http.dart' as http;

class IdLinkConfig {
  static const authorizeUrl = 'https://api.idlink.duckdns.org/oauth2/authorize';
  static const tokenUrl = 'https://api.idlink.duckdns.org/auth/token';
  static const meUrl = 'https://api.idlink.duckdns.org/users/me';
  static const clientId = 'YOUR_CLIENT_ID';

  // Must match the Redirect URI registered in step 2 and the Android manifest in step 5
  static const callbackScheme = 'com.example.myapp';
  static const redirectUri = '$callbackScheme://callback';
}

class IdLinkException implements Exception {
  IdLinkException(this.message);

  final String message;

  @override
  String toString() => message;
}

// ---------- PKCE helpers ----------
final _random = Random.secure();

String _base64UrlNoPadding(List<int> bytes) =>
    base64UrlEncode(bytes).replaceAll('=', '');

String _randomString(int length) {
  final bytes = List<int>.generate(length, (_) => _random.nextInt(256));
  return _base64UrlNoPadding(bytes).substring(0, length);
}

String _challengeFor(String verifier) =>
    _base64UrlNoPadding(sha256.convert(utf8.encode(verifier)).bytes);

// ---------- Sign in: browser, then code exchange, then user ----------
Future<Map<String, dynamic>> signIn() async {
  final verifier = _randomString(64);
  final challenge = _challengeFor(verifier);
  final state = _randomString(16);

  final authorizeUri = Uri.parse(IdLinkConfig.authorizeUrl).replace(
    queryParameters: {
      'client_id': IdLinkConfig.clientId,
      'redirect_uri': IdLinkConfig.redirectUri,
      'state': state,
      'code_challenge': challenge,
      'code_challenge_method': 'S256',
    },
  );

  // Opens the system browser and waits until IDLink redirects back to the app
  final String callback;
  try {
    callback = await FlutterWebAuth2.authenticate(
      url: authorizeUri.toString(),
      callbackUrlScheme: IdLinkConfig.callbackScheme,
    );
  } on PlatformException {
    throw IdLinkException('Sign-in was cancelled.');
  }

  final params = Uri.parse(callback).queryParameters;

  final error = params['error'];
  if (error != null) {
    throw IdLinkException(params['error_description'] ?? error);
  }
  if (params['state'] != state) {
    throw IdLinkException('Invalid state (CSRF protection).');
  }
  final code = params['code'];
  if (code == null) {
    throw IdLinkException('IDLink did not return a code.');
  }

  // Exchange the code for tokens
  final res = await http.post(
    Uri.parse(IdLinkConfig.tokenUrl),
    headers: {'Content-Type': 'application/json'},
    body: jsonEncode({
      'grant_type': 'authorization_code',
      'code': code,
      'code_verifier': verifier,
      'client_id': IdLinkConfig.clientId,
      'redirect_uri': IdLinkConfig.redirectUri,
    }),
  );
  if (res.statusCode < 200 || res.statusCode >= 300) {
    throw IdLinkException('Failed to exchange the code (HTTP \${res.statusCode})');
  }

  final tokens = jsonDecode(res.body) as Map<String, dynamic>;
  final accessToken = tokens['accessToken'];
  if (accessToken is! String) {
    throw IdLinkException('IDLink did not return an access token.');
  }

  return getMe(accessToken);
}

// ---------- Get the signed-in user ----------
Future<Map<String, dynamic>> getMe(String accessToken) async {
  final res = await http.get(
    Uri.parse(IdLinkConfig.meUrl),
    headers: {'Authorization': 'Bearer $accessToken'},
  );
  if (res.statusCode < 200 || res.statusCode >= 300) {
    throw IdLinkException('Unable to fetch the user (HTTP \${res.statusCode})');
  }
  return jsonDecode(res.body) as Map<String, dynamic>;
}
`;

export const mainCode = `// lib/main.dart
import 'dart:convert';

import 'package:flutter/material.dart';

import 'idlink.dart';

void main() => runApp(const MyApp());

class MyApp extends StatelessWidget {
  const MyApp({super.key});

  @override
  Widget build(BuildContext context) {
    return const MaterialApp(home: LoginPage());
  }
}

class LoginPage extends StatefulWidget {
  const LoginPage({super.key});

  @override
  State<LoginPage> createState() => _LoginPageState();
}

class _LoginPageState extends State<LoginPage> {
  Map<String, dynamic>? _user;
  String? _error;
  bool _loading = false;

  Future<void> _signIn() async {
    setState(() {
      _loading = true;
      _error = null;
    });
    try {
      final user = await signIn();
      if (!mounted) return;
      // You decide where to keep the user (Provider, Riverpod, Bloc...)
      setState(() => _user = user);
    } on IdLinkException catch (e) {
      if (!mounted) return;
      setState(() => _error = e.message);
    } catch (e) {
      if (!mounted) return;
      setState(() => _error = 'Unexpected error: $e');
    } finally {
      if (mounted) setState(() => _loading = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('IDLink')),
      body: Center(
        child: Padding(
          padding: const EdgeInsets.all(24),
          child: _loading
              ? const CircularProgressIndicator()
              : Column(
                  mainAxisAlignment: MainAxisAlignment.center,
                  children: [
                    if (_user != null) Text('Welcome \${jsonEncode(_user)}'),
                    if (_error != null)
                      Text('Error: $_error', style: const TextStyle(color: Colors.red)),
                    const SizedBox(height: 16),
                    ElevatedButton(
                      onPressed: _signIn,
                      child: const Text('Sign in with IDLink'),
                    ),
                  ],
                ),
        ),
      ),
    );
  }
}
`;
