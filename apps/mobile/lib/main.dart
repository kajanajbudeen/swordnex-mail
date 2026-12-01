import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'screens/inbox_screen.dart';

void main() {
  WidgetsFlutterBinding.ensureInitialized();
  SystemChrome.setSystemUIOverlayStyle(
    const SystemUiOverlayStyle(
      statusBarColor: Colors.transparent,
      statusBarIconBrightness: Brightness.light,
      systemNavigationBarColor: Color(0xFF090D16),
      systemNavigationBarIconBrightness: Brightness.light,
    ),
  );
  runApp(const SwordNexMailApp());
}

class SwordNexMailApp extends StatelessWidget {
  const SwordNexMailApp({super.key});

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      title: 'SwordNex Mail',
      debugShowCheckedModeBanner: false,
      themeMode: ThemeMode.dark,
      darkTheme: ThemeData(
        brightness: Brightness.dark,
        scaffoldBackgroundColor: const Color(0xFF090D16),
        primaryColor: const Color(0xFF0EA5E9),
        colorScheme: const ColorScheme.dark(
          primary: Color(0xFF0EA5E9),
          secondary: Color(0xFF38BDF8),
          surface: Color(0xFF111827),
          background: Color(0xFF090D16),
        ),
        appBarTheme: const AppBarTheme(
          backgroundColor: Color(0xFF0B0F19),
          elevation: 0,
        ),
        fontFamily: 'Inter',
      ),
      home: const InboxScreen(),
    );
  }
}
