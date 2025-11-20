// Update line 29 - change from 'userid' to 'user_id'
async function aggregateUserData(
  supabase: any,
  userId: string
): Promise<UserHealthData> {
  const [
    genomic,
    medications,
    metabolomics,
    microbiome,
    labResults,
    surveys,
    wearableData,
    pilotUserData
  ] = await Promise.all([
    supabase.from('genomic_summary').select('*').eq('user_id', userId),
    supabase.from('medication_history').select('*').eq('user_id', userId),
    supabase.from('metabolomics_summary').select('*').eq('user_id', userId),
    supabase.from('microbiome_summary').select('*').eq('user_id', userId),
    supabase.from('structured_lab_results').select('*').eq('user_id', userId),
    supabase.from('surveys_adherence_logs').select('*').eq('user_id', userId),
    supabase.from('wearable_daily_aggregates').select('*').eq('user_id', userId),
    supabase.from('pilot_user_data').select('*').eq('user_id', userId) // CHANGED: userid → user_id
  ]);

  return {
    userId,
    genomic: genomic.data || [],
    medications: medications.data || [],
    metabolomics: metabolomics.data || [],
    microbiome: microbiome.data || [],
    labResults: labResults.data || [],
    surveys: surveys.data || [],
    wearableData: wearableData.data || [],
    pilotUserData: pilotUserData.data || []
  };
}