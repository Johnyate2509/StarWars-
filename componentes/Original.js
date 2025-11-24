// 🔥 Código con dos letras reveladas automáticamente

import React, { useEffect, useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Alert,
ActivityIndicator, ScrollView } from 'react-native';
import { doc, getDoc, setDoc, updateDoc } from 'firebase/firestore';
import { db, auth } from '../firebase/firebaseconfig';
import { onAuthStateChanged } from 'firebase/auth';

const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ-:.\' 0123456789'.split('');
const MAX_ATTEMPTS = 5;

export default function JuegoPeople() {
  const [peopleName, setPeopleName] = useState('');
  const [peopleId, setPeopleId] = useState('');
  const [guessedLetters, setGuessedLetters] = useState([]);
  const [wrongGuesses, setWrongGuesses] = useState(0);
  const [gameOver, setGameOver] = useState(false);
  const [gameWon, setGameWon] = useState(false);
  const [loading, setLoading] = useState(true);
  const [userWin, setUserWin] = useState(0);
  const [userLose, setUserLose] = useState(0);
  const [uid, setUid] = useState(null);

  // Escuchar login
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (user) setUid(user.uid);
    });
    return unsubscribe;
  }, []);

  // Traer datos del usuario
  useEffect(() => {
    if (!uid) return;

    const traerDatos = async () => {
      const docRef = doc(db, 'usuarios', uid);
      const docSnap = await getDoc(docRef);

      if (docSnap.exists()) {
        const data = docSnap.data();
        setUserWin(data.ganados || 0);
        setUserLose(data.perdidos || 0);
      } else {
        await setDoc(docRef, { ganados: 0, perdidos: 0 });
        setUserWin(0);
        setUserLose(0);
      }

      setLoading(false);
    };

    traerDatos();
  }, [uid]);


  // ================================
  // 🔥 Obtener personaje aleatorio
  // ================================
  useEffect(() => {
    const getRandomPeople = async () => {
      const id = Math.floor(Math.random() * 82) + 1;

      try {
        const res = await fetch(`https://www.swapi.tech/api/people/${id}`);
        const json = await res.json();

        const name = json.result.properties.name.toUpperCase();

        setPeopleName(name);
        setPeopleId(id);

        // 👇👇 REVELAR DOS LETRAS AUTOMÁTICAMENTE
        const firstTwo = name.substring(0, 2).split('');
        setGuessedLetters(firstTwo);

        setLoading(false);
      } catch (e) {
        console.error('Error al obtener personaje:', e);
      }
    };

    getRandomPeople();
  }, []);


  const guardarResultado = async (acierto) => {
    if (!uid) return;

    const fecha = new Date().toISOString();
    const resultado = {
      uid,
      personaje: peopleName,
      aciertos: acierto ? 1 : 0,
      errores: acierto ? 0 : 1,
      fecha,
    };

    try {
      await setDoc(doc(db, 'resultados', `${uid}_${fecha}`), resultado);

      const docRef = doc(db, 'usuarios', uid);
      await updateDoc(docRef, {
        ganados: acierto ? userWin + 1 : userWin,
        perdidos: !acierto ? userLose + 1 : userLose,
      });
    } catch (e) {
      console.error('Error al guardar:', e);
    }
  };


  const handleLetterClick = async (letter) => {
    if (guessedLetters.includes(letter) || gameOver || gameWon) return;

    const updatedGuessed = [...guessedLetters, letter];
    setGuessedLetters(updatedGuessed);

    if (!peopleName.includes(letter)) {
      const newWrong = wrongGuesses + 1;
      setWrongGuesses(newWrong);

      if (newWrong >= MAX_ATTEMPTS) {
        setGameOver(true);
        setUserLose(userLose + 1);
        await guardarResultado(false);
      }
    } else {
      const allCorrect = peopleName.split('').every((l) => updatedGuessed.includes(l));

      if (allCorrect) {
        setGameWon(true);
        setUserWin(userWin + 1);
        await guardarResultado(true);
      }
    }
  };


  const renderWord = () =>
    peopleName.split('').map((letter, index) => (
      <Text key={index} style={styles.letter}>
        {guessedLetters.includes(letter) || gameOver || gameWon ? letter : '_'}
      </Text>
    ));


  // ========================
  // 🔁 Reiniciar el juego
  // ========================
  const restartGame = () => {
    setGuessedLetters([]);
    setWrongGuesses(0);
    setGameOver(false);
    setGameWon(false);
    setLoading(true);
    setPeopleName('');

    const id = Math.floor(Math.random() * 82) + 1;

    fetch(`https://www.swapi.tech/api/people/${id}`)
      .then((res) => res.json())
      .then((json) => {
        const name = json.result.properties.name.toUpperCase();
        setPeopleName(name);
        setPeopleId(id);

        // 🔥 Revelar 2 letras también aquí
        const firstTwo = name.substring(0, 2).split('');
        setGuessedLetters(firstTwo);

        setLoading(false);
      });
  };


  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>Adivina el Personaje de Star Wars</Text>

      <Text style={styles.stats}>Ganados: {userWin} | Perdidos: {userLose}</Text>

      {loading ? (
        <ActivityIndicator size="large" />
      ) : (
        <>
          <Text>ID: {peopleId}</Text>
          <View style={styles.wordContainer}>{renderWord()}</View>

          <View style={styles.keyboard}>
            {ALPHABET.map((letter) => (
              <TouchableOpacity
                key={letter}
                onPress={() => handleLetterClick(letter)}
                disabled={guessedLetters.includes(letter) || gameOver || gameWon}
                style={[
                  styles.key,
                  guessedLetters.includes(letter) && styles.keyDisabled,
                ]}
              >
                <Text>{letter}</Text>
              </TouchableOpacity>
            ))}
          </View>

          <Text style={styles.attempts}>
            Fallos: {wrongGuesses} / {MAX_ATTEMPTS}
          </Text>

          {gameOver && (
            <Text style={styles.lost}>💀 ¡Perdiste! Era: {peopleName}</Text>
          )}

          {gameWon && <Text style={styles.won}>🎉 ¡Ganaste!</Text>}

          {(gameOver || gameWon) && (
            <TouchableOpacity style={styles.button} onPress={restartGame}>
              <Text style={styles.buttonText}>Jugar otra vez</Text>
            </TouchableOpacity>
          )}
        </>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 20, alignItems: 'center' },
  title: { fontSize: 24, marginBottom: 10 },
  stats: { marginBottom: 10, fontSize: 16 },
  wordContainer: { flexDirection: 'row', marginBottom: 20, flexWrap: 'wrap' },
  letter: { fontSize: 28, marginHorizontal: 4 },
  keyboard: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    marginBottom: 20,
  },
  key: {
    backgroundColor: '#eee',
    padding: 10,
    margin: 4,
    borderRadius: 4,
    width: 40,
    alignItems: 'center',
  },
  keyDisabled: { backgroundColor: '#ccc' },
  attempts: { fontSize: 16, marginBottom: 10 },
  lost: { color: 'red', fontSize: 18 },
  won: { color: 'green', fontSize: 18 },
  button: {
    marginTop: 10,
    padding: 10,
    backgroundColor: '#0066cc',
    borderRadius: 5,
  },
  buttonText: { color: 'white', fontWeight: 'bold' },
});
