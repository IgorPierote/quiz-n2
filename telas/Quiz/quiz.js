import { useEffect, useState } from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Text, View, TouchableOpacity } from 'react-native';
import { getQuestionsWithAlternatives } from '../../services/dbServices';

export default function Quiz({ route, navigation }) {
    const { tema } = route.params;
    const [questions, setQuestions] = useState([]);
    const [current, setCurrent] = useState(0);

    useEffect(() => {
        const loadQuestions = async () => {
            const qs = await getQuestionsWithAlternatives(tema.id, 5); // pega 5 perguntas
            setQuestions(qs);
        };
        loadQuestions();
    }, [tema]);

    if (questions.length === 0) {
        return (
            <SafeAreaView style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#121212' }}>
                <Text style={{ color: '#FFF' }}>Carregando perguntas...</Text>
            </SafeAreaView>
        );
    }

    const question = questions[current];

    return (
        <SafeAreaView style={{ flex: 1, backgroundColor: '#121212', padding: 20 }}>
            <Text style={{ fontSize: 20, fontWeight: '600', color: '#FFF', marginBottom: 20 }}>
                {question.question}
            </Text>

            {question.alternatives.map((alt, idx) => (
                <TouchableOpacity
                    key={alt.id}
                    style={{
                        backgroundColor: 'rgba(255,255,255,0.05)',
                        borderRadius: 12,
                        padding: 15,
                        marginBottom: 12,
                    }}
                >
                    <Text style={{ color: '#FFF' }}>{alt.alternative}</Text>
                </TouchableOpacity>
            ))}

            <View style={{ marginTop: 20 }}>
                <TouchableOpacity
                    onPress={() => setCurrent((prev) => (prev + 1 < questions.length ? prev + 1 : prev))}
                    style={{
                        backgroundColor: '#4361EE',
                        padding: 16,
                        borderRadius: 12,
                        alignItems: 'center',
                    }}
                >
                    <Text style={{ color: '#FFF', fontWeight: '600' }}>
                        Próxima Pergunta
                    </Text>
                </TouchableOpacity>
            </View>
        </SafeAreaView>
    );
}