def calculate_seo_score(data):
    score = 100
    if not data.get('title'):
        score -= 20
    elif len(data['title']) > 60:
        score -= 10
    
    if not data.get('meta_description'):
        score -= 20
    elif len(data['meta_description']) > 160:
        score -= 10
        
    headings = data.get('headings', {})
    if not headings.get('h1'):
        score -= 15
    if not headings.get('h2'):
        score -= 5
        
    return max(0, score)
