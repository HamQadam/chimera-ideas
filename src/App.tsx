// src/App.tsx
import { useState, useEffect, useRef, type FC, type FormEvent } from 'react';
import './styles/App.css'; // استایل‌ها را در این فایل قرار بده

// تعریف انواع داده‌ای
type Sender = 'user' | 'wizard';
interface Message {
    sender: Sender;
    text: string;
}

// کامپوننت جادوگر (می‌تواند در فایل جداگانه‌ای باشد)
const Wizard: FC<{ messages: Message[], onSendMessage: (msg: string) => void }> = ({ messages, onSendMessage }) => {
    // ... کد کامپوننت Wizard از پاسخ قبلی دقیقا همینجاست ...
    // ... هیچ تغییری لازم ندارد ...
    const [input, setInput] = useState<string>('');
    const messagesEndRef = useRef<HTMLDivElement>(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(scrollToBottom, [messages]);

    const handleSend = (e: FormEvent) => {
        e.preventDefault();
        if (input.trim()) {
            onSendMessage(input);
            setInput('');
        }
    };

    return (
        <div className="wizardContainer">
            <div className="wizardMessages">
                {messages.map((msg, index) => (
                    <div key={index} className={`message ${msg.sender}`}>
                        {msg.text.split('\n').map((line, i) => <p key={i}>{line}</p>)}
                    </div>
                ))}
                <div ref={messagesEndRef} />
            </div>
            <form onSubmit={handleSend} className="wizardForm">
                <input type="text" value={input} onChange={(e) => setInput(e.target.value)} placeholder="اینجا بنویس..." className="wizardInput" />
                <button type="submit" className="wizardButton">بفرست</button>
            </form>
        </div>
    );
};

// یک نوع داده برای نگهداری اطلاعات تم‌ها
type Themes = {
    [key: string]: {
        initial_message: string;
    }
};

const App: FC = () => {
    const [themes, setThemes] = useState<Themes | null>(null);
    const [currentTheme, setCurrentTheme] = useState<string>('');
    const [isWizardActive, setWizardActive] = useState<boolean>(false);
    const [messages, setMessages] = useState<Message[]>([]);
    const [isLoading, setIsLoading] = useState<boolean>(false);

    useEffect(() => {
        if (isWizardActive) {
            setMessages([{ sender: 'wizard', text: 'فکر کردی این هم یکی دیگر از آن‌هاست؟\nآخرین باری که از چیزی کلافه شدی، کی بود؟' }]);
        }
    }, [isWizardActive]);

    // در اولین بارگذاری، لیست تم‌ها را از بک‌اند می‌گیریم
    useEffect(() => {
        fetch('https://stage.engine.cityscape.ir/themes')
            .then(res => res.json())
            .then((data: Themes) => {
                setThemes(data);
                // یک تم تصادفی برای شروع انتخاب می‌کنیم
                const availableThemes = Object.keys(data);
                const randomTheme = availableThemes[Math.floor(Math.random() * availableThemes.length)];
                setCurrentTheme(randomTheme);
            });
    }, []);

// src/App.tsx -> inside the App component

    // وقتی کاربر روی دکمه "شروع کنید" کلیک می‌کند
    const handleStartWizard = () => {
        if (themes && currentTheme) {
            // پیام اولیه را بر اساس تم فعلی تنظیم می‌کنیم
            setMessages([{ sender: 'wizard', text: themes[currentTheme].initial_message }]);
            setWizardActive(true);
        }
    };

    const handleSendMessage = async (userMessage: string) => {
        const newMessages: Message[] = [...messages, { sender: 'user', text: userMessage }];
        setMessages(newMessages);
        setIsLoading(true);

        try {
            const response = await fetch('https://stage.engine.cityscape.ir/chimera', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    complaint: userMessage,
                    theme: currentTheme // <<-- این خط جدید است
                }),
            });

            if (!response.ok) {
                throw new Error('کائنات امروز پاسخگو نیست...');
            }

            // حالا دیتا یک آبجکت با کلیدهای title و description است
            const data: { title: string, description: string } = await response.json();

            // ما پاسخ را به شکل دلخواه خودمان فرمت می‌کنیم
            const formattedReply = `${data.title}\n\n${data.description}`;

            setMessages(prev => [...prev, { sender: 'wizard', text: formattedReply }]);

        } catch (error) {
            const errorMessage = (error instanceof Error) ? error.message : 'یک خطای ناشناخته رخ داد.';
            setMessages(prev => [...prev, { sender: 'wizard', text: errorMessage }]);
        } finally {
            setIsLoading(false);
        }
    };

    if (!isWizardActive) {
        return (
            <div className="facadeContainer">
                <h1>صندوقچه کیمِرا</h1>
                <p>هر قفلی، با شکایتی گشوده می‌شود.</p>
                <button onClick={handleStartWizard} className="ctaButton" disabled={!currentTheme}>
                    {currentTheme ? "گشودن صندوقچه" : "در حال آماده‌سازی..."}
                </button>
            </div>
        );
    }

    return (
        <div className="mainContainer">
            <Wizard messages={messages} onSendMessage={handleSendMessage} />
            {isLoading && <div className="loading">کائنات در حال زمزمه است...</div>}
        </div>
    );
}

export default App;