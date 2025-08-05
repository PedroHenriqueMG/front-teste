# Dynamic Form Builder

A powerful Next.js application for creating and managing dynamic forms with conditional logic, real-time analytics, and intelligent response collection.

## 🚀 Quick Start

### Prerequisites

- Node.js 18+ 
- npm

### Installation

1. **Clone and install dependencies:**
   ```bash
   git clone <repository-url>
   cd dynamic-form-builder
   npm install
   ```

2. **Seed the database with sample data:**
   ```bash
   npm run seed
   ```

3. **Start the development server:**
   ```bash
   npm run dev
   ```

4. **Open your browser:**
   Navigate to `http://localhost:3000`

## 📊 Database Schema

The application uses SQLite with the following schema:

### Core Tables

#### `formulario` (Forms)
| Column | Type | Description |
|--------|------|-------------|
| `id` | TEXT (UUID) | Primary key |
| `titulo` | TEXT | Form title |
| `descricao` | TEXT | Form description |
| `ordem` | INTEGER | Display order |
| `created_at` | DATETIME | Creation timestamp |
| `updated_at` | DATETIME | Last update timestamp |

#### `pergunta` (Questions)
| Column | Type | Description |
|--------|------|-------------|
| `id` | TEXT (UUID) | Primary key |
| `id_formulario` | TEXT | Foreign key to formulario |
| `titulo` | TEXT | Question title |
| `codigo` | TEXT | Question code/identifier |
| `orientacao_resposta` | TEXT | Response guidance text |
| `ordem` | INTEGER | Question order |
| `obrigatoria` | BOOLEAN | Required question flag |
| `sub_pergunta` | BOOLEAN | Conditional question flag |
| `tipo_pergunta` | TEXT | Question type (see types below) |

**Question Types:**
- `Sim_Nao` - Yes/No questions
- `multipla_escolha` - Multiple choice (select many)
- `unica_escolha` - Single choice (select one)
- `texto_livre` - Free text input
- `Inteiro` - Integer number input
- `Numero_com_duas_casas_decimais` - Decimal number input

#### `opcoes_respostas` (Answer Options)
| Column | Type | Description |
|--------|------|-------------|
| `id` | TEXT (UUID) | Primary key |
| `id_pergunta` | TEXT | Foreign key to pergunta |
| `resposta` | TEXT | Option text |
| `ordem` | INTEGER | Display order |
| `resposta_aberta` | BOOLEAN | Open-ended response flag |

#### `opcoes_resposta_pergunta` (Conditional Logic)
| Column | Type | Description |
|--------|------|-------------|
| `id` | TEXT (UUID) | Primary key |
| `id_opcao_resposta` | TEXT | Foreign key to opcoes_respostas |
| `id_pergunta` | TEXT | Foreign key to conditional pergunta |

#### `respostas_formulario` (Form Responses)
| Column | Type | Description |
|--------|------|-------------|
| `id` | TEXT (UUID) | Primary key |
| `id_formulario` | TEXT | Foreign key to formulario |
| `respondent_id` | TEXT | Anonymous respondent identifier |
| `submitted_at` | DATETIME | Submission timestamp |

#### `respostas_pergunta` (Question Responses)
| Column | Type | Description |
|--------|------|-------------|
| `id` | TEXT (UUID) | Primary key |
| `id_resposta_formulario` | TEXT | Foreign key to respostas_formulario |
| `id_pergunta` | TEXT | Foreign key to pergunta |
| `resposta` | TEXT | Response value |
| `created_at` | DATETIME | Response timestamp |

## 🔌 API Endpoints

### Forms Management

#### `GET /api/forms`
Retrieve all forms with question counts.

**Response:**
```json
[
  {
    "id": "uuid",
    "titulo": "Form Title",
    "descricao": "Form Description",
    "ordem": 1,
    "created_at": "2024-01-01T00:00:00.000Z",
    "updated_at": "2024-01-01T00:00:00.000Z",
    "question_count": 5
  }
]
```

#### `POST /api/forms`
Create a new form with questions and conditional logic.

**Request Body:**
```json
{
  "titulo": "Form Title",
  "descricao": "Form Description",
  "questions": [
    {
      "titulo": "Question Title",
      "codigo": "question_code",
      "orientacao_resposta": "Response guidance",
      "ordem": 1,
      "obrigatoria": true,
      "sub_pergunta": false,
      "tipo_pergunta": "unica_escolha",
      "options": [
        {
          "resposta": "Option 1",
          "ordem": 1,
          "resposta_aberta": false,
          "conditional_questions": ["conditional_question_id"]
        }
      ]
    }
  ]
}
```

#### `GET /api/forms/[id]`
Retrieve a specific form with all questions, options, and conditional logic.

**Response:**
```json
{
  "id": "uuid",
  "titulo": "Form Title",
  "descricao": "Form Description",
  "questions": [
    {
      "id": "uuid",
      "titulo": "Question Title",
      "codigo": "question_code",
      "tipo_pergunta": "unica_escolha",
      "options": [
        {
          "id": "uuid",
          "resposta": "Option 1",
          "conditional_questions": ["conditional_question_id"]
        }
      ]
    }
  ]
}
```

### Response Collection

#### `POST /api/responses`
Submit form responses.

**Request Body:**
```json
{
  "formId": "form_uuid",
  "responses": [
    {
      "questionId": "question_uuid",
      "resposta": "response_value"
    }
  ]
}
```

### Analytics

#### `GET /api/analytics`
Retrieve analytics data for all forms.

**Response:**
```json
{
  "totalForms": 5,
  "totalResponses": 150,
  "forms": [
    {
      "id": "uuid",
      "titulo": "Form Title",
      "responseCount": 30,
      "questions": [
        {
          "id": "uuid",
          "titulo": "Question Title",
          "responses": [
            {
              "value": "Option 1",
              "count": 15
            }
          ]
        }
      ]
    }
  ]
}
```

## 🎯 Application Features

### Form Builder
- **Dynamic Question Types**: Support for 6 different question types
- **Conditional Logic**: Show/hide questions based on previous answers
- **Drag & Drop**: Reorder questions and options
- **Validation**: Required field validation and custom rules
- **Preview**: Real-time form preview while building

### Form Rendering
- **Responsive Design**: Works on desktop and mobile devices
- **Conditional Display**: Questions appear based on user responses
- **Progress Tracking**: Visual progress indicator
- **Auto-save**: Responses are saved automatically

### Analytics Dashboard
- **Response Overview**: Total responses and completion rates
- **Question Analysis**: Individual question response breakdowns
- **Data Export**: Export responses in various formats
- **Real-time Updates**: Live data updates

### Key Functionality

#### Conditional Logic System
The application implements a sophisticated conditional logic system:

1. **Question Dependencies**: Questions can be marked as `sub_pergunta` (conditional)
2. **Trigger Mapping**: The `opcoes_resposta_pergunta` table maps answer options to conditional questions
3. **Dynamic Rendering**: The form renderer evaluates conditions in real-time

**Example Flow:**
```
Question 1: "Are you satisfied?" (Yes/No)
├── If "Yes" → Show Question 2: "What did you like?"
└── If "No" → Show Question 3: "What could we improve?"
```

#### Response Processing
- **Anonymous Responses**: Each submission gets a unique `respondent_id`
- **Data Integrity**: Foreign key constraints ensure data consistency
- **Flexible Storage**: Responses stored as text to support all question types

## 🛠 Development

### Project Structure
```
dynamic-form-builder/
├── app/                    # Next.js app directory
│   ├── api/               # API routes
│   ├── forms/             # Form management pages
│   ├── analytics/         # Analytics dashboard
│   └── globals.css        # Global styles
├── components/            # Reusable UI components
│   ├── ui/               # Base UI components (shadcn/ui)
│   ├── form-renderer.tsx # Form rendering logic
│   └── navigation.tsx    # Navigation component
├── lib/                  # Utility libraries
│   ├── database.ts       # Database connection and schema
│   └── utils.ts          # Helper functions
├── scripts/              # Database scripts
│   └── seed-sqlite.ts    # Database seeding
└── data/                 # SQLite database files
```

### Database Management

#### Seeding Data
```bash
npm run seed
```
This creates sample forms with conditional logic examples.

#### Database Location
The SQLite database is automatically created at `data/forms.db` when the application starts.

#### Schema Updates
The database schema is automatically created when the application starts. To modify the schema:

1. Update the `createTables` function in `lib/database.ts`
2. Restart the application
3. The new schema will be applied automatically

### Environment Variables
No environment variables are required for local development. The application uses SQLite for data storage.

## 🚀 Deployment

### Build for Production
```bash
npm run build
npm start
```

### Database Considerations
- The SQLite database file (`data/forms.db`) should be backed up regularly
- For production, consider migrating to a more robust database like PostgreSQL
- Ensure the `data/` directory has proper write permissions

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📝 License

This project is licensed under the MIT License.

## 🆘 Support

For issues and questions:
1. Check the existing issues
2. Create a new issue with detailed information
3. Include steps to reproduce the problem

---

**Built with:** Next.js 15, React 19, SQLite, Tailwind CSS, shadcn/ui 