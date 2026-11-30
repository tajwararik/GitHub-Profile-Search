import { useState } from "react";
import { useSearchResults, useFetchData } from "./services/github";
import Hero from "./components/Hero";
import DisplayRepos from "./components/Repo";
import "./globals.css";

function App() {
  const [username, setUsername] = useState("github");

  const [searchUser, setSearchUser] = useState("");

  const [viewAll, setViewAll] = useState(false);

  const { userInfo, userRepos, loading } = useFetchData(username);

  const { searchResults } = useSearchResults(searchUser);

  const handleSearchUser = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchUser(e.target.value);
  };

  const handleGetUser = (username: string) => {
    setUsername(username);
    setSearchUser("");
    setViewAll(false);
  };

  const displayRepos = !viewAll ? userRepos.slice(0, 4) : userRepos;

  return (
    <main className="w-full min-h-screen font-fn relative">
      {loading ? (
        <p className="text-fn-white absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2">
          Loading...
        </p>
      ) : (
        <>
          <Hero
            userInfo={userInfo}
            searchUser={searchUser}
            handleSearchUser={handleSearchUser}
            searchResults={searchResults}
            handleGetUser={handleGetUser}
          />
          <DisplayRepos userRepos={displayRepos} />
          {!viewAll && (
            <p
              className="w-fit text-sm font-semibold text-fn-white mx-auto mb-12 cursor-pointer"
              onClick={() => setViewAll(true)}
            >
              View all repositories
            </p>
          )}
        </>
      )}
    </main>
  );
}

export default App;
