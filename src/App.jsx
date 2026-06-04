import {useState,useEffect,useRef} from 'react'
const API_URL="https://jsonplaceholder.typicode.com/users"

export default function App() {
  const [query,setQuery]=useState("")// input
  const [debouncedQuery,setDebouncedQuery]=useState("") // 500 ms 
  const [results,setResults]=useState([])
  const [loading,setLoading]=useState(false)
  const [error,setError]=useState(null)


  const latestRequestId=useRef(0);
  //latestRequestId.current=0

  useEffect(()=>{
    const timer=setTimeout(()=>{
      setDebouncedQuery(query)
    },500)
    return ()=>clearTimeout(timer)
  },[query])

  //api call
  useEffect(()=>{
    //if input is empty 
    if(!debouncedQuery.trim()){
      setError(null)
      setResults([])
      setLoading(false)
      return
    }

    const fetchData =async ()=>{
      setLoading(true);
      setError(null);
      const requestId= ++latestRequestId.current
      try{
        const res= await fetch(`${API_URL}?name_like=${debouncedQuery}`)
        if (!res.ok) throw new Error("Failed to fetch")
        const data =await res.json()
      
        if(requestId===latestRequestId.current){
          setResults(data)
        }
      }
      catch(err){
        if(requestId===latestRequestId.current){
          setError(err.message)
        }
      }
      finally{
        if(requestId===latestRequestId.current){
          setLoading(false)
        }
      }
    }
    fetchData()
  },[debouncedQuery])


  return (
    <div>
      <h2>User Search</h2>
      <input 
        type="text" 
        placeholder='Enter a text' 
        value={query} onChange={(e)=>setQuery(e.target.value)}/>
      
      {loading && <p>Loading...</p>}
      {error&& <p>{error}</p>}
      {
        !loading && !error && debouncedQuery && results.length ===0 &&(
          <p>No results found</p>
        )
      }
      <ul>
      {
        results.map((user)=>(
          <li key={user.id}>
            {user.name} | {user.email}
          </li>
        ))
      }
      </ul>
    </div>
  )
}