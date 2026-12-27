// Run offline on macOS. Send only the scores to the dashboard.
import Foundation
import NaturalLanguage

let documents = try JSONDecoder().decode([String].self, from: FileHandle.standardInput.readDataToEndOfFile())
guard let model = NLEmbedding.sentenceEmbedding(for: .english) else {
    fatalError("Install the English sentence embedding on this Mac")
}
let vectors = documents.map { text -> [Double] in
    guard let vector = model.vector(for: text) else { fatalError("No English vector") }
    let norm = sqrt(vector.reduce(0) { $0 + $1 * $1 })
    return vector.map { $0 / max(norm, 1e-12) }
}
let scores = vectors.map { a in
    vectors.map { b in Int((100 * zip(a,b).reduce(0.0) { $0 + $1.0 * $1.1 }).rounded()) }
}
FileHandle.standardOutput.write(try JSONEncoder().encode(scores))
