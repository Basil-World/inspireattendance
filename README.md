# Welcome to your Lovable project

## Project info

**URL**: https://lovable.dev/projects/570f23b6-886c-409e-9bf7-4d85b4e39ec0

## How can I edit this code?

There are several ways of editing your application.

**Use Lovable**

## Google Sheets Setup

### 1. Create Google Sheets API Key

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select an existing one
3. Enable the Google Sheets API
4. Create credentials (API Key)
5. Restrict the API key to Google Sheets API for security

### 2. Prepare Your Google Sheet

Your Google Sheet should have the following structure:

#### Sheet Names:
- `Plus One` - For Plus One class students
- `Plus Two` - For Plus Two class students
- `Plus One Attendance` - For Plus One attendance records (optional)
- `Plus Two Attendance` - For Plus Two attendance records (optional)

#### Column Structure:
- **Column A**: Student Name
- **Column B**: Roll Number
- **Additional columns**: Can be used for other student information

#### Example Sheet Structure:
```
| Name          | Roll Number | Email               |
|---------------|-------------|---------------------|
| Adnan         | 001         | adnan@example.com   |
| Athul Krishna | 002         | athul@example.com   |
| Karthik P     | 003         | karthik@example.com |
```

### 3. Configure the Application

1. Get your Google Sheet ID from the URL:
   ```
   https://docs.google.com/spreadsheets/d/[SHEET_ID]/edit
   ```

2. In the application, click the **Settings** button in the header

3. Enter your:
   - **Sheet ID**: `1eLEY8EXD758obmzU9XZg5jxGWc2L43V7kLTir-fmH_Q`
   - **API Key**: `AIzaSyDwoIjPNFJ9ZwzcVbHJTY2NzrHevQQlB84`

4. Click **Save Configuration**

## Getting Started

1. Clone the repository
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the development server:
   ```bash
   npm run dev
   ```
4. Open [http://localhost:8080](http://localhost:8080) in your browser
- TypeScript
- React
- shadcn-ui
- Tailwind CSS

## How can I deploy this project?

Simply open [Lovable](https://lovable.dev/projects/570f23b6-886c-409e-9bf7-4d85b4e39ec0) and click on Share -> Publish.

## Can I connect a custom domain to my Lovable project?

Yes, you can!

To connect a domain, navigate to Project > Settings > Domains and click Connect Domain.

Read more here: [Setting up a custom domain](https://docs.lovable.dev/features/custom-domain#custom-domain)
