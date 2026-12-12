import axios from 'axios'
import request from '@/utils/request'
import { API_BASE_URL, MAIN_DOMAIN } from '@/utils/config'

export const profileUrl = handle => MAIN_DOMAIN + '/@' + handle
export const loadProfile = () => request.get('/space/profile')
export const saveProfile = data => request.post('/space/profile', data)

// The public reader never sends a session token or third-party cookies.
export async function readPublicProfile(handle, signal) {
  const { data } = await axios.get(API_BASE_URL + '/space/publicProfile', {
    params: { handle }, signal, timeout: 12000, withCredentials: false
  })
  if (data?.code !== 1 || !Array.isArray(data.data?.links)) throw new Error('profile unavailable')
  return data.data
}
