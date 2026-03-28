#!/bin/bash
set -e

echo "🏃 Running Dashboard — Setup"
echo "════════════════════════════════════════"
echo ""

# Check Node.js
if ! command -v node &> /dev/null; then
  echo "❌ Node.js is required. Install it from https://nodejs.org"
  exit 1
fi

NODE_VERSION=$(node -v | cut -d'v' -f2 | cut -d'.' -f1)
if [ "$NODE_VERSION" -lt 18 ]; then
  echo "❌ Node.js 18+ required. You have $(node -v)"
  exit 1
fi

echo "✅ Node.js $(node -v) detected"

# Install dependencies
echo ""
echo "📦 Installing dependencies..."
npm install

# Create .env.local if it doesn't exist
if [ ! -f .env.local ]; then
  echo ""
  echo "📝 Setting up environment variables..."
  cp .env.example .env.local

  echo ""
  echo "You'll need three things:"
  echo ""
  echo "1️⃣  STRAVA API CREDENTIALS"
  echo "   → Go to https://www.strava.com/settings/api"
  echo "   → Create an app (any name/website works)"
  echo "   → Set 'Authorization Callback Domain' to: localhost"
  echo ""

  read -p "   Enter your Strava Client ID: " STRAVA_ID
  read -p "   Enter your Strava Client Secret: " STRAVA_SECRET

  echo ""
  echo "2️⃣  ANTHROPIC API KEY (for AI training insights)"
  echo "   → Go to https://console.anthropic.com/settings/keys"
  echo "   → (Optional — dashboard works without it, AI insights won't)"
  echo ""

  read -p "   Enter your Anthropic API key (or press Enter to skip): " ANTHROPIC_KEY

  # Generate NextAuth secret
  NEXTAUTH_SECRET=$(openssl rand -base64 32)

  # Write .env.local
  cat > .env.local << EOF
STRAVA_CLIENT_ID=${STRAVA_ID}
STRAVA_CLIENT_SECRET=${STRAVA_SECRET}
NEXTAUTH_SECRET=${NEXTAUTH_SECRET}
NEXTAUTH_URL=http://localhost:3000
ANTHROPIC_API_KEY=${ANTHROPIC_KEY}
EOF

  echo ""
  echo "✅ Environment configured"
else
  echo ""
  echo "✅ .env.local already exists — skipping"
fi

# Create data directory
mkdir -p data

echo ""
echo "════════════════════════════════════════"
echo "✅ Setup complete!"
echo ""
echo "Run the dashboard with:"
echo "  npm run dev"
echo ""
echo "Then open http://localhost:3000 in your browser."
echo "════════════════════════════════════════"
