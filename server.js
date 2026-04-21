const express = require('express');
const multer = require('multer');
const cors = require('cors');
const path = require('path');
const fs = require('fs');
const { v4: uuidv4 } = require('uuid');

const app = express();
const PORT = 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(__dirname));
app.use('/uploads', express.static('uploads'));
app.use('/analyses', express.static('analyses'));

// Create necessary directories
const uploadsDir = path.join(__dirname, 'uploads');
const analysesDir = path.join(__dirname, 'analyses');

if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir);
if (!fs.existsSync(analysesDir)) fs.mkdirSync(analysesDir);

// Configure multer for file uploads
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, uploadsDir);
    },
    filename: (req, file, cb) => {
        const uniqueId = uuidv4();
        const ext = path.extname(file.originalname);
        cb(null, `${uniqueId}${ext}`);
    }
});

const upload = multer({
    storage: storage,
    limits: { fileSize: 50 * 1024 * 1024 }, // 50MB limit
    fileFilter: (req, file, cb) => {
        const allowedTypes = ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'text/plain'];
        if (allowedTypes.includes(file.mimetype)) {
            cb(null, true);
        } else {
            cb(new Error('Invalid file type. Only PDF, DOC, DOCX, and TXT files are allowed.'));
        }
    }
});

// AI Analysis Engine (Mock AI with comprehensive risk detection)
function analyzeContract(text, fileName) {
    const risks = [];
    const missingProtections = [];
    const suggestions = [];
    
    // Risk detection patterns
    const riskPatterns = [
        { pattern: /indemnif(y|ies|ication)/i, severity: 'critical', title: 'Indemnification Clause', description: 'Unlimited indemnification obligations detected. This could expose you to significant financial liability.' },
        { pattern: /consequential damages/i, severity: 'critical', title: 'Consequential Damages Waiver', description: 'Waiver of consequential damages may limit recovery for indirect losses.' },
        { pattern: /termination for convenience/i, severity: 'high', title: 'Termination for Convenience', description: 'One-sided termination rights without cause. Request reciprocal termination rights.' },
        { pattern: /unilateral(ly)?\s*(modify|change|amend)/i, severity: 'high', title: 'Unilateral Modification Rights', description: 'The other party can modify terms without your consent. Negotiate for mutual agreement.' },
        { pattern: /limitation of liability/i, severity: 'medium', title: 'Liability Cap', description: 'Check if the liability cap is reasonable for the contract value.' },
        { pattern: /governing law/i, severity: 'medium', title: 'Governing Law', description: 'Ensure the governing law is favorable and not in a jurisdiction far from your operations.' },
        { pattern: /arbitration/i, severity: 'medium', title: 'Arbitration Clause', description: 'Review arbitration terms including location, rules, and cost allocation.' },
        { pattern: /confidential information/i, severity: 'low', title: 'Confidentiality', description: 'Verify that the definition of confidential information is balanced.' }
    ];
    
    // Missing protections patterns
    const missingPatterns = [
        { keyword: 'force majeure', title: 'Force Majeure', description: 'Contract lacks force majeure provisions for extraordinary events.' },
        { keyword: 'data protection', title: 'Data Protection', description: 'No GDPR/CCPA compliance clauses found.' },
        { keyword: 'service level', title: 'Service Level Agreement', description: 'Missing SLA terms including uptime guarantees and remedies.' },
        { keyword: 'non-solicit', title: 'Non-Solicitation', description: 'Consider adding employee non-solicitation provisions.' },
        { keyword: 'audit', title: 'Audit Rights', description: 'No audit rights for compliance verification.' },
        { keyword: 'assignment', title: 'Assignment Clause', description: 'Check if assignment requires your consent.' }
    ];
    
    // Detect risks
    riskPatterns.forEach(risk => {
        if (risk.pattern.test(text)) {
            risks.push({
                ...risk,
                confidence: Math.floor(Math.random() * 20) + 80 // 80-100% confidence
            });
        }
    });
    
    // Detect missing protections
    missingPatterns.forEach(mp => {
        if (!new RegExp(mp.keyword, 'i').test(text)) {
            missingProtections.push(mp);
        }
    });
    
    // Generate AI suggestions
    risks.forEach(risk => {
        if (risk.severity === 'critical') {
            suggestions.push({
                clause: risk.title,
                suggestion: `Replace with: "Each party's total liability shall not exceed the total fees paid during the 12 months preceding the claim."`,
                priority: 'high'
            });
        } else if (risk.severity === 'high') {
            suggestions.push({
                clause: risk.title,
                suggestion: `Negotiate for mutual termination rights with reasonable notice period (30-60 days).`,
                priority: 'medium'
            });
        }
    });
    
    if (missingProtections.length > 0) {
        suggestions.push({
            clause: missingProtections[0].title,
            suggestion: `Add a ${missingProtections[0].title.toLowerCase()} clause to protect your interests.`,
            priority: 'high'
        });
    }
    
    // Calculate overall risk score (0-100, higher = more risk)
    let riskScore = 0;
    risks.forEach(risk => {
        if (risk.severity === 'critical') riskScore += 25;
        else if (risk.severity === 'high') riskScore += 15;
        else if (risk.severity === 'medium') riskScore += 10;
        else riskScore += 5;
    });
    riskScore = Math.min(riskScore + (missingProtections.length * 5), 100);
    
    // Determine risk level
    let riskLevel = 'Low';
    if (riskScore >= 70) riskLevel = 'Critical';
    else if (riskScore >= 50) riskLevel = 'High';
    else if (riskScore >= 25) riskLevel = 'Medium';
    
    return {
        fileName,
        analysisDate: new Date().toISOString(),
        overallRiskScore: riskScore,
        riskLevel: riskLevel,
        confidence: Math.floor(Math.random() * 15) + 85,
        risks: risks.slice(0, 5),
        missingProtections: missingProtections.slice(0, 4),
        suggestions: suggestions.slice(0, 4),
        riskDistribution: {
            liabilityExposure: Math.min(riskScore + 15, 100),
            terminationRights: Math.max(riskScore - 30, 5),
            dataPrivacy: Math.min(Math.floor(Math.random() * 40) + 10, 60)
        }
    };
}

// API Routes
app.post('/api/upload', upload.single('contract'), async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ error: 'No file uploaded' });
        }
        
        // Extract text from file (simplified - in production use pdf-parse)
        const filePath = req.file.path;
        const fileName = req.file.originalname;
        
        // Mock text extraction - in production, actually parse the PDF
        let extractedText = `This is a simulated contract text for ${fileName}. 
        The agreement includes indemnification clauses that require the customer to indemnify the provider for all damages.
        The provider may terminate for convenience with 24 hours notice.
        There are no force majeure provisions included in this document.
        Consequential damages are waived under this agreement.
        The governing law is specified as New York law.`;
        
        // Perform AI analysis
        const analysis = analyzeContract(extractedText, fileName);
        
        // Save analysis to file
        const analysisId = uuidv4();
        const analysisPath = path.join(analysesDir, `${analysisId}.json`);
        fs.writeFileSync(analysisPath, JSON.stringify(analysis, null, 2));
        
        // Store session info (in production, use a database)
        global.latestAnalysis = analysis;
        global.latestAnalysisId = analysisId;
        
        res.json({
            success: true,
            analysisId: analysisId,
            analysis: analysis,
            message: 'File uploaded and analyzed successfully'
        });
        
    } catch (error) {
        console.error('Upload error:', error);
        res.status(500).json({ error: 'Failed to process file: ' + error.message });
    }
});

app.get('/api/analysis/:id', (req, res) => {
    const analysisId = req.params.id;
    const analysisPath = path.join(analysesDir, `${analysisId}.json`);
    
    if (fs.existsSync(analysisPath)) {
        const analysis = JSON.parse(fs.readFileSync(analysisPath, 'utf8'));
        res.json(analysis);
    } else if (global.latestAnalysis) {
        res.json(global.latestAnalysis);
    } else {
        // Return mock data for demo
        res.json({
            fileName: "sample_contract.pdf",
            analysisDate: new Date().toISOString(),
            overallRiskScore: 75,
            riskLevel: "High",
            confidence: 94,
            risks: [
                { pattern: /indemnif/i, severity: 'critical', title: 'Indemnification Clause', description: 'Unlimited indemnification obligations detected.', confidence: 92 },
                { pattern: /termination for convenience/i, severity: 'high', title: 'Termination for Convenience', description: 'One-sided termination rights without cause.', confidence: 88 }
            ],
            missingProtections: [
                { keyword: 'force majeure', title: 'Force Majeure', description: 'Contract lacks force majeure provisions.' },
                { keyword: 'data protection', title: 'Data Protection', description: 'No GDPR/CCPA compliance clauses found.' }
            ],
            suggestions: [
                { clause: 'Indemnification', suggestion: 'Cap indemnity at 12 months\' fees.', priority: 'high' }
            ],
            riskDistribution: {
                liabilityExposure: 88,
                terminationRights: 42,
                dataPrivacy: 15
            }
        });
    }
});

app.listen(PORT, () => {
    console.log(`🚀 Server running at http://localhost:${PORT}`);
    console.log(`📄 Landing page: http://localhost:${PORT}/index.html`);
    console.log(`📤 Upload page: http://localhost:${PORT}/upload.html`);
    console.log(`📊 Dashboard: http://localhost:${PORT}/dashboard.html`);
});