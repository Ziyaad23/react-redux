import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchAsyncCharactersDetails, getSelectedCharacterDetails, removeCharacterDetails, fetchAsyncQuotes, getSelectedCharacterQuotes, fetchAsyncNextCharacter, getNextCharacter } from '../../Features/characters/characterSlice';

// Shows a character can appear in (no seasons for the film)
const SHOWS = [
    { key: 'breaking_bad', name: 'Breaking Bad', seasons: [1, 2, 3, 4, 5] },
    { key: 'better_call_saul', name: 'Better Call Saul', seasons: [1, 2, 3, 4, 5, 6] },
    { key: 'el_camino', name: 'El Camino' },
];

// Number of nicknames displayed before the "Show more" button
const VISIBLE_ALIASES = 4;
const MAX_QUOTE_LENGTH = 160;

// The API gives "09-07-1958", "1971", "March 1966" or "Unknown": only the first one needs formatting
const formatBirthday = (birthday) => {
    const match = /^(\d{2})-(\d{2})-(\d{4})$/.exec(birthday);
    if (!match) {
        return birthday;
    }
    const [, month, day, year] = match;
    return new Date(year, month - 1, day).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
};

const Tile = ({ active, children }) => (
    <li className={`flex items-center justify-center h-[50px] min-w-[50px] px-2 rounded border font-bold text-[17px] ${active ? 'bg-green-700 border-green-700 text-white' : 'bg-white border-gray-300 text-gray-500'}`}>
        {children}
        <span className="sr-only">{active ? ', appears' : ', does not appear'}</span>
    </li>
);

const CharacterDetail = () => {

    const { char_id } = useParams();
    const dispatch = useDispatch();

    // Selected character, undefined while it is loading
    const character = useSelector(getSelectedCharacterDetails)[0];
    // Random quote for the selected character, null while it is loading
    const dataQuotes = useSelector(getSelectedCharacterQuotes);
    const nextCharacter = useSelector(getNextCharacter);

    const [showAllAliases, setShowAllAliases] = useState(false);
    // Quote being written by the user
    const [quote, setQuote] = useState('');
    // Quotes added by the user, kept in local storage for each character
    const [quotes, setQuotes] = useState([]);

    useEffect(() => {
        // Start fresh for each character, with the quotes from local storage
        window.scrollTo(0, 0);
        setShowAllAliases(false);
        setQuote('');
        setQuotes(JSON.parse(localStorage.getItem(char_id)) || []);

        dispatch(fetchAsyncCharactersDetails(char_id));
        dispatch(fetchAsyncNextCharacter(char_id));
        return () => {
            // Remove previous character details on page load
            dispatch(removeCharacterDetails());
        }
    }, [dispatch, char_id])

    const name = character && character.name;
    useEffect(() => {
        // Fetch a quote once the name of the character is known
        if (name) {
            dispatch(fetchAsyncQuotes(name));
        }
    }, [dispatch, name])

    const addQuote = (e) => {
        e.preventDefault();
        // Add new quote for character and store in local storage
        if (quote.trim()) {
            const newQuotes = [...quotes, { id: new Date().getTime().toString(), title: quote.trim() }];
            setQuotes(newQuotes);
            localStorage.setItem(char_id, JSON.stringify(newQuotes));
            setQuote('');
        }
    };

    if (!character) {
        return (
            <section className="pt-36 px-4 flex justify-center">
                <svg role="status" className="mr-2 w-8 h-8 text-gray-100 animate-spin fill-green-600" viewBox="0 0 100 101" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M100 50.5908C100 78.2051 77.6142 100.591 50 100.591C22.3858 100.591 0 78.2051 0 50.5908C0 22.9766 22.3858 0.59082 50 0.59082C77.6142 0.59082 100 22.9766 100 50.5908ZM9.08144 50.5908C9.08144 73.1895 27.4013 91.5094 50 91.5094C72.5987 91.5094 90.9186 73.1895 90.9186 50.5908C90.9186 27.9921 72.5987 9.67226 50 9.67226C27.4013 9.67226 9.08144 27.9921 9.08144 50.5908Z" fill="currentColor"></path>
                    <path d="M93.9676 39.0409C96.393 38.4038 97.8624 35.9116 97.0079 33.5539C95.2932 28.8227 92.871 24.3692 89.8167 20.348C85.8452 15.1192 80.8826 10.7238 75.2124 7.41289C69.5422 4.10194 63.2754 1.94025 56.7698 1.05124C51.7666 0.367541 46.6976 0.446843 41.7345 1.27873C39.2613 1.69328 37.813 4.19778 38.4501 6.62326C39.0873 9.04874 41.5694 10.4717 44.0505 10.1071C47.8511 9.54855 51.7191 9.52689 55.5402 10.0491C60.8642 10.7766 65.9928 12.5457 70.6331 15.2552C75.2735 17.9648 79.3347 21.5619 82.5849 25.841C84.9175 28.9121 86.7997 32.2913 88.1811 35.8758C89.083 38.2158 91.5421 39.6781 93.9676 39.0409Z" fill="currentFill"></path>
                </svg>
            </section>
        );
    }

    const randomQuote = dataQuotes && dataQuotes[0];
    const shows = SHOWS.filter(({ key }) => character.appearance[key].length > 0);
    const aliases = showAllAliases ? character.aliases : character.aliases.slice(0, VISIBLE_ALIASES);
    const hiddenAliases = character.aliases.length - VISIBLE_ALIASES;

    return (
        <main className="min-h-screen bg-gray-100 text-gray-800">
            <section className="bg-gray-800 text-white pt-24">
                <div className="max-w-6xl mx-auto px-5 md:px-8 pb-10 lg:pb-16">
                    <div className="flex items-center justify-between mb-5 text-[15px] font-medium text-gray-300">
                        <Link to="/" className="flex items-center gap-2 min-h-[44px] hover:text-white">
                            <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M11 4 L6 9 L11 14" /></svg>
                            All characters
                        </Link>
                        {nextCharacter &&
                            <Link to={`/character/${nextCharacter.char_id}`} className="flex items-center gap-2 min-h-[44px] text-right hover:text-white">
                                {nextCharacter.name}
                                <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M7 4 L12 9 L7 14" /></svg>
                            </Link>
                        }
                    </div>

                    <div className="flex flex-col md:flex-row gap-8 lg:gap-16">
                        <img src={character.img} alt={character.name} className="w-full md:w-72 lg:w-[360px] h-80 md:h-[480px] shrink-0 object-cover object-top rounded-md bg-amber-200" />

                        <div className="flex-1 min-w-0 flex flex-col justify-between gap-8">
                            <div>
                                <h1 className="text-5xl lg:text-7xl xl:text-[84px] leading-none xl:leading-none font-extrabold tracking-tight break-words">{character.name}</h1>
                                {character.full_name !== character.name &&
                                    <p className="mt-2 text-lg text-gray-300">{character.full_name}</p>
                                }
                                <dl className="mt-6 flex flex-wrap gap-x-10 gap-y-4">
                                    <div>
                                        <dt className="text-sm text-gray-400">Played by</dt>
                                        <dd className="text-lg font-semibold">{character.portrayed}</dd>
                                    </div>
                                    <div>
                                        <dt className="text-sm text-gray-400">Born</dt>
                                        <dd className="text-lg font-semibold">{formatBirthday(character.birthday)}</dd>
                                    </div>
                                    <div>
                                        <dt className="text-sm text-gray-400">Status</dt>
                                        <dd className={`text-lg font-semibold ${character.status === 'Dead' ? 'text-amber-200' : 'text-green-300'}`}>{character.status}</dd>
                                    </div>
                                </dl>
                            </div>

                            <div className="border-t border-gray-600 pt-7" aria-live="polite">
                                {randomQuote &&
                                    <>
                                        <blockquote className="text-2xl lg:text-[32px] leading-tight lg:leading-tight font-semibold break-words">“{randomQuote.quote}”</blockquote>
                                        <button type="button" onClick={() => dispatch(fetchAsyncQuotes(character.name))} className="mt-5 min-h-[48px] px-6 rounded-md font-semibold text-white bg-green-700 hover:bg-green-800">Another quote</button>
                                    </>
                                }
                                {dataQuotes && !randomQuote &&
                                    <p className="text-lg text-gray-300">No quotes found for {character.name}.</p>
                                }
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            <section className="bg-white">
                <div className="max-w-6xl mx-auto px-5 md:px-8 py-10 lg:py-16 flex flex-wrap items-start gap-12">
                    {shows.length > 0 &&
                        <div className="flex-1 basis-[336px] min-w-0">
                            <h2 className="text-2xl font-bold">Seen in</h2>
                            {shows.map(({ key, name, seasons }) => (
                                <div key={key} className="mt-6">
                                    <h3 className="font-semibold">{name}</h3>
                                    <ul className="mt-2.5 flex flex-wrap gap-1.5">
                                        {seasons
                                            ? seasons.map((season) => <Tile key={season} active={character.appearance[key].includes(season)}>S{season}</Tile>)
                                            : <Tile active>Film</Tile>
                                        }
                                    </ul>
                                </div>
                            ))}
                        </div>
                    }

                    {character.occupation.length > 0 &&
                        <div className="flex-1 basis-72 min-w-0">
                            <h2 className="text-2xl font-bold">Jobs</h2>
                            <ul className="mt-3 text-[17px] divide-y divide-gray-200">
                                {character.occupation.map((occupation) => <li key={occupation} className="py-3">{occupation}</li>)}
                            </ul>
                        </div>
                    }

                    {character.aliases.length > 0 &&
                        <div className="flex-1 basis-56 min-w-0">
                            <h2 className="text-2xl font-bold">Also known as</h2>
                            <ul className="mt-6 flex flex-wrap gap-2">
                                {aliases.map((alias) => <li key={alias} className="px-3.5 py-1.5 rounded-full bg-gray-100 font-medium">{alias}</li>)}
                            </ul>
                            {hiddenAliases > 0 &&
                                <button type="button" aria-expanded={showAllAliases} onClick={() => setShowAllAliases(!showAllAliases)} className="mt-3 min-h-[44px] font-semibold text-green-700 underline underline-offset-4 hover:text-green-800">
                                    {showAllAliases ? 'Show fewer names' : `Show ${hiddenAliases} more ${hiddenAliases === 1 ? 'name' : 'names'}`}
                                </button>
                            }
                        </div>
                    }
                </div>
            </section>

            <section className="max-w-6xl mx-auto px-5 md:px-8 py-10 lg:py-16 flex flex-col md:flex-row gap-8 lg:gap-14">
                <form onSubmit={addQuote} className="md:w-2/5">
                    <h2 className="text-2xl font-bold">Your quotes</h2>
                    <label htmlFor="own-quote" className="block mt-3.5 mb-3 font-medium">Add a quote from {character.name}</label>
                    <textarea
                        id="own-quote"
                        className="block w-full px-3.5 py-3 bg-white border border-gray-500 rounded-md"
                        rows="3"
                        maxLength={MAX_QUOTE_LENGTH}
                        onChange={(e) => setQuote(e.target.value)}
                        value={quote}
                    ></textarea>
                    <div className="mt-3.5 flex items-center justify-between gap-4">
                        <span className="text-sm text-gray-600">{quote.length} of {MAX_QUOTE_LENGTH} characters</span>
                        <button type="submit" className="min-h-[48px] px-6 rounded-md font-semibold text-white bg-green-700 hover:bg-green-800">Add quote</button>
                    </div>
                </form>

                <div className="flex-1 min-w-0">
                    {quotes.length === 0 ? (
                        <div className="min-h-[180px] p-6 flex flex-col items-center justify-center text-center border border-dashed border-gray-400 rounded-md">
                            <p className="text-lg font-semibold">No quotes yet</p>
                            <p className="mt-1 max-w-xs text-gray-600">Quotes you add appear here. They are saved on this device only.</p>
                        </div>
                    ) : (
                        <ul className="space-y-3">
                            {quotes.map((item) => <li key={item.id} className="px-5 py-4 bg-white rounded-md text-lg font-medium break-words">“{item.title}”</li>)}
                        </ul>
                    )}
                </div>
            </section>
        </main>
    );
};

export default CharacterDetail;
