import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import baseURL from '../../Common/apis/characterApis';

//Convert a character from the API to the fields used by the components
const toCharacter = (character) => ({
    char_id: character.character_id,
    name: character.name,
    full_name: character.full_name,
    img: character.images[0],
    aliases: character.aliases,
    portrayed: character.portrayed_by,
    birthday: character.birthday,
    status: character.status,
    occupation: character.occupations,
    //Seasons for each show: { breaking_bad: [1, 2], better_call_saul: [], el_camino: [] }
    appearance: character.appearance,
});

//Fetch all characters
export const fetchAsyncCharacters = createAsyncThunk('characters/fetchAsyncCharacters', async (char_limit) => {
    const response = await baseURL
        .get(`/characters`)
    //The API always returns every character, so apply the limit here
    return response.data.slice(0, char_limit).map(toCharacter);
});

//Fetch character details
export const fetchAsyncCharactersDetails = createAsyncThunk('characters/fetchAsyncCharactersDetails', async (char_id) => {
    const response = await baseURL
        .get(`/characters/${char_id}`)
    return [toCharacter(response.data)];
});

//Fetch the character that comes after this one in the list
export const fetchAsyncNextCharacter = createAsyncThunk('characters/fetchAsyncNextCharacter', async (char_id) => {
    const response = await baseURL
        .get(`/characters`)
    const index = response.data.findIndex((character) => String(character.character_id) === char_id);
    const next = index === -1 ? undefined : response.data[index + 1];
    return next ? { char_id: next.character_id, name: next.name } : null;
});

//Fetch random death of a character
export const fetchAsyncDeath = createAsyncThunk('characters/fetchAsyncDeath', async () => {
    const response = await baseURL
        .get(`/deaths/random`)
    const { character, image, cause, responsible, last_words } = response.data;
    return { death: character, img: image, cause, responsible: responsible.join(', '), last_words };
});

//Fetch quotes for a character
export const fetchAsyncQuotes = createAsyncThunk('characters/fetchAsyncQuotes', async (char_name) => {
    const response = await baseURL
        .get(`/quotes/random?character=${encodeURIComponent(char_name)}`)
    //The response is empty when the character has no quotes
    return response.data ? [response.data] : [];
});

const initialState = {
    characters: [],
    //null until the first answer from the API
    quotes: null,
    charactersDetails: [],
    nextCharacter: null,
    death: [],
};

const characterSlice = createSlice({
    name: 'characters',
    initialState,
    reducers: {
        removeCharacterDetails: (state) => {
            state.charactersDetails = {};
            state.quotes = null;
            state.nextCharacter = null;
        },
    },
    extraReducers: {
        //Fetch all characters status pending
        [fetchAsyncCharacters.pending]: () => {
            return;
        },
        //Fetch all characters status fulfilled
        [fetchAsyncCharacters.fulfilled]: (state, { payload }) => {
            return { ...state, characters: payload };
        },
        //Fetch all characters status rejected
        [fetchAsyncCharacters.rejected]: () => {
            return;
        },
        //Fetch quotes status pending
        [fetchAsyncQuotes.pending]: () => {
            return;
        },
        //Fetch quotes status fulfilled
        [fetchAsyncQuotes.fulfilled]: (state, { payload }) => {
            return { ...state, quotes: payload };
        },
        //Fetch quotes status rejected
        [fetchAsyncQuotes.rejected]: (state) => {
            return { ...state, quotes: state.quotes || [] };
        },
        //Fetch next character status fulfilled
        [fetchAsyncNextCharacter.fulfilled]: (state, { payload }) => {
            return { ...state, nextCharacter: payload };
        },
        //Fetch character details status pending
        [fetchAsyncCharactersDetails.pending]: () => {
            return;
        },
        //Fetch character details status fulfilled
        [fetchAsyncCharactersDetails.fulfilled]: (state, { payload }) => {
            return { ...state, charactersDetails: payload };
        },
        //Fetch character details status rejected
        [fetchAsyncCharactersDetails.rejected]: () => {
            return;
        },
        //Fetch random death status pending
        [fetchAsyncDeath.pending]: () => {
            return;
        },
        //Fetch random death status fulfilled
        [fetchAsyncDeath.fulfilled]: (state, { payload }) => {
            return { ...state, death: payload };
        },
        //Fetch random death status rejected
        [fetchAsyncDeath.rejected]: () => {
            return;
        },
    }
});

export const { removeCharacterDetails } = characterSlice.actions;
export const getAllCharacters = (state) => state.characters.characters;
export const getSelectedCharacterDeath = (state) => state.characters.death;
export const getSelectedCharacterQuotes = (state) => state.characters.quotes;
export const getSelectedCharacterDetails = (state) => state.characters.charactersDetails;
export const getNextCharacter = (state) => state.characters.nextCharacter;
export default characterSlice.reducer;
